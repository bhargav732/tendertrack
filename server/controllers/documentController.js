import fs from 'node:fs/promises';
import path from 'node:path';
import Document from '../models/Document.js';
import Tender from '../models/Tender.js';
import ApiError from '../utils/ApiError.js';
import logActivity from '../utils/logActivity.js';
import { notifyAdmins, notifyUsers } from '../utils/notify.js';
import { accessibleTenderIds, getTenderOr404 } from '../utils/access.js';
import { canMoveDocument } from '../utils/statusMachine.js';
import { addDays } from '../utils/urgency.js';
import { dateRange, escapeRegex, listParam, pagination, sortParam, str } from '../utils/query.js';
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../config/constants.js';
import { UPLOAD_DIR } from '../middleware/upload.js';
import { decorateDocument } from './tenderController.js';

const CLOSED_TENDER = ['Submitted', 'Won', 'Lost'];

const fileInfo = (f) => ({ storedName: f.filename, originalName: f.originalname, size: f.size, mimeType: f.mimetype });
const removeFile = (storedName) => storedName && fs.unlink(path.join(UPLOAD_DIR, storedName)).catch(() => {});

// Loads a document and checks the user can access its tender
async function getDocumentOr404(id, user) {
  const doc = await Document.findById(id);
  if (!doc) throw new ApiError(404, 'Document not found');
  const tender = await getTenderOr404(doc.tender, user).catch(() => {
    throw new ApiError(404, 'Document not found');
  });
  return { doc, tender };
}

// Business rule: a document must be ready on or before the tender's own submission date
function ensureDeadlineFits(deadline, tender) {
  if (deadline && addDays(0, deadline) > addDays(0, tender.submissionDeadline)) {
    throw new ApiError(400, 'Document deadline cannot be after the tender submission deadline');
  }
}

function ensureTenderOpen(tender) {
  if (CLOSED_TENDER.includes(tender.status)) {
    throw new ApiError(400, `This tender is already ${tender.status.toLowerCase()}; its documents are locked`);
  }
}

// GET /api/documents  - all documents the user can see, with filters
export async function listDocuments(req, res) {
  const { page, limit, skip } = pagination(req.query, 10);
  const filter = {};

  const ids = await accessibleTenderIds(req.user);
  if (ids) filter.tender = { $in: ids };

  const tenderId = str(req.query.tender);
  if (tenderId) {
    if (ids && !ids.some((id) => String(id) === tenderId)) throw new ApiError(404, 'Tender not found');
    filter.tender = tenderId;
  }

  const statuses = listParam(req.query.status, DOCUMENT_STATUSES);
  if (statuses.length) filter.status = { $in: statuses };
  const types = listParam(req.query.type, DOCUMENT_TYPES);
  if (types.length) filter.type = { $in: types };

  const search = str(req.query.search);
  if (search) filter.name = new RegExp(escapeRegex(search), 'i');

  // Calendar view asks for one month at a time
  const range = dateRange(req.query);
  if (range) filter.deadline = range;

  // Quick filters used by the dashboard cards
  const due = str(req.query.due);
  const today = addDays(0);
  if (due === 'overdue') {
    filter.deadline = { $lt: today };
    filter.status = { $ne: 'Approved', ...(statuses.length && { $in: statuses }) };
  } else if (due === 'week') {
    filter.deadline = { $gte: today, $lt: addDays(8) };
    filter.status = { $ne: 'Approved', ...(statuses.length && { $in: statuses }) };
  }

  const sort = sortParam(req.query.sort, ['deadline', 'createdAt', 'name', 'status', 'updatedAt'], 'deadline');

  const [items, total] = await Promise.all([
    Document.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .populate('tender', 'title referenceNo status submissionDeadline')
      .populate('uploadedBy', 'name')
      .populate('reviewedBy', 'name')
      .lean(),
    Document.countDocuments(filter)
  ]);

  res.json({
    items: items.map((d) => decorateDocument(d, req.user)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit))
  });
}

// POST /api/tenders/:id/documents  (multipart: name, type, deadline, file?)
export async function createDocument(req, res) {
  let tender;
  try {
    tender = await getTenderOr404(req.params.id, req.user);
    ensureTenderOpen(tender);
    ensureDeadlineFits(req.body.deadline, tender);
  } catch (err) {
    if (req.file) await removeFile(req.file.filename);
    throw err;
  }

  const doc = await Document.create({
    ...req.body,
    tender: tender._id,
    file: req.file ? fileInfo(req.file) : null,
    uploadedBy: req.user._id
  });

  // First document added -> the tender is now being worked on
  if (tender.status === 'Draft') {
    tender.status = 'In Progress';
    await tender.save();
    await logActivity({ entityType: 'Tender', entityId: tender._id, tender: tender._id, action: 'STATUS_CHANGED', label: tender.title, from: 'Draft', to: 'In Progress', note: 'First document added', by: req.user._id });
  }

  await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'CREATED', label: doc.name, by: req.user._id });
  if (req.file) {
    await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'FILE_UPLOADED', label: doc.name, note: req.file.originalname, by: req.user._id });
  }
  res.status(201).json({ document: decorateDocument(doc.toObject(), req.user) });
}

// PUT /api/documents/:id  - edit name/type/deadline (only while Pending or Rejected)
export async function updateDocument(req, res) {
  const { doc, tender } = await getDocumentOr404(req.params.id, req.user);
  ensureTenderOpen(tender);
  if (!['Pending', 'Rejected'].includes(doc.status)) {
    throw new ApiError(400, `Cannot edit a document that is ${doc.status.toLowerCase()}`);
  }

  ensureDeadlineFits(req.body.deadline, tender);

  // A new deadline means reminders should be sent again
  if (req.body.deadline && +req.body.deadline !== +doc.deadline) doc.remindersSent = [];
  Object.assign(doc, req.body);
  await doc.save();

  await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'UPDATED', label: doc.name, by: req.user._id });
  res.json({ document: decorateDocument(doc.toObject(), req.user) });
}

// PUT /api/documents/:id/file  - upload or replace the file
export async function uploadFile(req, res) {
  if (!req.file) throw new ApiError(400, 'Choose a file to upload');

  let doc, tender;
  try {
    ({ doc, tender } = await getDocumentOr404(req.params.id, req.user));
    ensureTenderOpen(tender);
    if (!['Pending', 'Rejected'].includes(doc.status)) {
      throw new ApiError(400, `The file is locked while the document is ${doc.status.toLowerCase()}`);
    }
  } catch (err) {
    await removeFile(req.file.filename);
    throw err;
  }

  const oldFile = doc.file?.storedName;
  const from = doc.status;
  doc.file = fileInfo(req.file);

  // Re-uploading after a rejection sends the document back to Pending
  if (doc.status === 'Rejected') {
    doc.status = 'Pending';
    doc.remarks = '';
    doc.reviewedBy = null;
  }
  await doc.save();
  await removeFile(oldFile);

  await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'FILE_UPLOADED', label: doc.name, note: req.file.originalname, by: req.user._id });
  if (from !== doc.status) {
    await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'STATUS_CHANGED', label: doc.name, from, to: doc.status, note: 'New file uploaded', by: req.user._id });
  }
  res.json({ document: decorateDocument(doc.toObject(), req.user) });
}

// PATCH /api/documents/:id/status  { status, remarks }
export async function changeDocumentStatus(req, res) {
  const { doc, tender } = await getDocumentOr404(req.params.id, req.user);
  ensureTenderOpen(tender);
  const { status, remarks } = req.body;

  const check = canMoveDocument(doc.status, status, req.user.role);
  if (!check.ok) throw new ApiError(check.forbidden ? 403 : 400, check.reason);
  if (status === 'Submitted' && !doc.file?.storedName) throw new ApiError(400, 'Upload the file before submitting');

  const from = doc.status;
  doc.status = status;
  if (status === 'Approved' || status === 'Rejected') {
    doc.reviewedBy = req.user._id;
    doc.remarks = remarks;
  } else if (status === 'Pending') {
    doc.remarks = remarks || doc.remarks;
  }
  await doc.save();

  await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'STATUS_CHANGED', label: doc.name, from, to: status, note: remarks, by: req.user._id });

  const link = `/tenders/${tender._id}`;
  if (status === 'Submitted') {
    await notifyAdmins({ title: 'Document waiting for review', message: `${doc.name} · ${tender.title}`, kind: 'status', link: '/review' }, req.user._id);
  } else if (String(doc.uploadedBy) !== String(req.user._id)) {
    await notifyUsers([doc.uploadedBy], {
      title: `Document ${status.toLowerCase()}`,
      message: status === 'Rejected' ? `${doc.name}: ${remarks}` : doc.name,
      kind: 'status',
      link
    });
  }

  await doc.populate([
    { path: 'uploadedBy', select: 'name' },
    { path: 'reviewedBy', select: 'name' },
    { path: 'tender', select: 'title referenceNo status submissionDeadline' }
  ]);
  res.json({ document: decorateDocument(doc.toObject(), req.user) });
}

// GET /api/documents/:id/file  - stream the file (access-checked, never a public URL)
export async function downloadFile(req, res) {
  const { doc } = await getDocumentOr404(req.params.id, req.user);
  if (!doc.file?.storedName) throw new ApiError(404, 'No file uploaded yet');

  const disposition = req.query.download === '1' ? 'attachment' : 'inline';
  // Helmet's page CSP would block the browser's built-in PDF viewer inside the preview iframe
  res.removeHeader('Content-Security-Policy');
  res.setHeader('Content-Type', doc.file.mimeType);
  res.setHeader('Content-Disposition', `${disposition}; filename="${encodeURIComponent(doc.file.originalName)}"`);
  res.sendFile(path.join(UPLOAD_DIR, doc.file.storedName), (err) => {
    if (err && !res.headersSent) res.status(404).json({ message: 'File is missing on the server' });
  });
}

// DELETE /api/documents/:id
export async function deleteDocument(req, res) {
  const { doc, tender } = await getDocumentOr404(req.params.id, req.user);
  ensureTenderOpen(tender);
  if (doc.status === 'Approved' && req.user.role !== 'admin') throw new ApiError(403, 'Only an admin can delete an approved document');

  await doc.deleteOne();
  await removeFile(doc.file?.storedName);
  await logActivity({ entityType: 'Document', entityId: doc._id, tender: tender._id, action: 'DELETED', label: doc.name, by: req.user._id });
  res.json({ message: 'Document deleted' });
}

// Used by the dashboard + review page: the tender list for a dropdown
export async function tenderOptions(req, res) {
  const ids = await accessibleTenderIds(req.user);
  const tenders = await Tender.find(ids ? { _id: { $in: ids } } : {})
    .select('title referenceNo status')
    .sort({ createdAt: -1 })
    .lean();
  res.json({ items: tenders });
}
