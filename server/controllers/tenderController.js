import fs from 'node:fs/promises';
import path from 'node:path';
import Tender from '../models/Tender.js';
import Document from '../models/Document.js';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import logActivity from '../utils/logActivity.js';
import { notifyUsers } from '../utils/notify.js';
import { getTenderOr404, tenderScope } from '../utils/access.js';
import { canMoveTender, nextTenderStatuses, nextDocumentStatuses } from '../utils/statusMachine.js';
import { daysLeft, urgencyOf, TENDER_DONE, addDays } from '../utils/urgency.js';
import { dateRange, escapeRegex, listParam, pagination, sortParam, str } from '../utils/query.js';
import { TENDER_CATEGORIES, TENDER_STATUSES } from '../config/constants.js';
import { UPLOAD_DIR } from '../middleware/upload.js';

// Document counts per tender in one aggregation (instead of one query per tender)
export async function progressFor(tenderIds) {
  const today = addDays(0);
  const rows = await Document.aggregate([
    { $match: { tender: { $in: tenderIds } } },
    {
      $group: {
        _id: '$tender',
        total: { $sum: 1 },
        approved: { $sum: { $cond: [{ $eq: ['$status', 'Approved'] }, 1, 0] } },
        rejected: { $sum: { $cond: [{ $eq: ['$status', 'Rejected'] }, 1, 0] } },
        overdue: {
          $sum: { $cond: [{ $and: [{ $ne: ['$status', 'Approved'] }, { $lt: ['$deadline', today] }] }, 1, 0] }
        }
      }
    }
  ]);
  return new Map(rows.map((r) => [String(r._id), r]));
}

export function decorateTender(tender, counts = {}) {
  const t = typeof tender.toObject === 'function' ? tender.toObject() : tender;
  const total = counts.total || 0;
  const approved = counts.approved || 0;
  const overdueDocs = counts.overdue || 0;
  const left = daysLeft(t.submissionDeadline);
  const urgency = urgencyOf(t.submissionDeadline, t.status, TENDER_DONE);
  const done = urgency === 'Done';

  return {
    ...t,
    docs: { total, approved, rejected: counts.rejected || 0, overdue: overdueDocs },
    progress: total ? Math.round((approved / total) * 100) : 0,
    daysLeft: left,
    urgency,
    // At risk = still open AND (a document is overdue, the deadline passed, or it is near and work remains)
    atRisk: !done && (overdueDocs > 0 || left < 0 || (left <= 3 && approved < total) || (total === 0 && left <= 7))
  };
}

export function decorateDocument(d, user) {
  return {
    ...d,
    daysLeft: daysLeft(d.deadline),
    urgency: urgencyOf(d.deadline, d.status),
    hasFile: Boolean(d.file?.storedName),
    nextStatuses: nextDocumentStatuses(d.status, user.role),
    editable: ['Pending', 'Rejected'].includes(d.status)
  };
}

export async function listTenders(req, res) {
  const { page, limit, skip } = pagination(req.query, 9);
  const filter = { ...tenderScope(req.user) };

  const search = str(req.query.search);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$and = [{ $or: [{ title: rx }, { referenceNo: rx }, { organization: rx }] }];
  }
  const statuses = listParam(req.query.status, TENDER_STATUSES);
  if (statuses.length) filter.status = { $in: statuses };
  const categories = listParam(req.query.category, TENDER_CATEGORIES);
  if (categories.length) filter.category = { $in: categories };

  const range = dateRange(req.query);
  if (range) filter.submissionDeadline = range;

  const sort = sortParam(req.query.sort, ['submissionDeadline', 'createdAt', 'estimatedValue', 'title'], 'submissionDeadline');

  const [items, total] = await Promise.all([
    Tender.find(filter).sort(sort).skip(skip).limit(limit).populate('createdBy', 'name').populate('assignedTo', 'name').lean(),
    Tender.countDocuments(filter)
  ]);

  const counts = await progressFor(items.map((t) => t._id));
  res.json({
    items: items.map((t) => decorateTender(t, counts.get(String(t._id)))),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit))
  });
}

export async function getTender(req, res) {
  const tender = await getTenderOr404(req.params.id, req.user);
  await tender.populate([
    { path: 'createdBy', select: 'name email' },
    { path: 'assignedTo', select: 'name email' }
  ]);

  const documents = await Document.find({ tender: tender._id })
    .sort({ deadline: 1 })
    .populate('uploadedBy', 'name')
    .populate('reviewedBy', 'name')
    .lean();

  const counts = (await progressFor([tender._id])).get(String(tender._id));
  res.json({
    tender: {
      ...decorateTender(tender, counts),
      nextStatuses: nextTenderStatuses(tender.status, req.user.role),
      canDelete: req.user.role === 'admin' || String(tender.createdBy._id) === String(req.user._id)
    },
    documents: documents.map((d) => decorateDocument(d, req.user))
  });
}

async function checkAssignees(ids) {
  if (!ids?.length) return [];
  const unique = [...new Set(ids)];
  const found = await User.countDocuments({ _id: { $in: unique }, isActive: true });
  if (found !== unique.length) throw new ApiError(400, 'One of the assigned users does not exist');
  return unique;
}

export async function createTender(req, res) {
  const assignedTo = await checkAssignees(req.body.assignedTo);
  const tender = await Tender.create({ ...req.body, assignedTo, createdBy: req.user._id, status: 'Draft' });

  await logActivity({ entityType: 'Tender', entityId: tender._id, tender: tender._id, action: 'CREATED', label: tender.title, by: req.user._id });
  await notifyUsers(
    assignedTo.filter((id) => id !== String(req.user._id)),
    { title: 'You were assigned a tender', message: tender.title, link: `/tenders/${tender._id}` }
  );
  res.status(201).json({ tender: decorateTender(tender) });
}

export async function updateTender(req, res) {
  const tender = await getTenderOr404(req.params.id, req.user);
  if (['Won', 'Lost'].includes(tender.status)) throw new ApiError(400, `A ${tender.status.toLowerCase()} tender can no longer be edited`);

  const before = tender.assignedTo.map(String);
  if (req.body.assignedTo) req.body.assignedTo = await checkAssignees(req.body.assignedTo);
  Object.assign(tender, req.body);
  await tender.save();

  await logActivity({ entityType: 'Tender', entityId: tender._id, tender: tender._id, action: 'UPDATED', label: tender.title, by: req.user._id });
  if (req.body.assignedTo) {
    const added = req.body.assignedTo.filter((id) => !before.includes(id) && id !== String(req.user._id));
    await notifyUsers(added, { title: 'You were assigned a tender', message: tender.title, link: `/tenders/${tender._id}` });
  }
  res.json({ tender: decorateTender(tender) });
}

export async function changeTenderStatus(req, res) {
  const tender = await getTenderOr404(req.params.id, req.user);
  const { status, note } = req.body;

  const check = canMoveTender(tender.status, status, req.user.role);
  if (!check.ok) throw new ApiError(check.forbidden ? 403 : 400, check.reason);

  // Business rule: a tender can only be submitted when every document is approved
  if (status === 'Submitted') {
    const [total, approved] = await Promise.all([
      Document.countDocuments({ tender: tender._id }),
      Document.countDocuments({ tender: tender._id, status: 'Approved' })
    ]);
    if (total === 0) throw new ApiError(400, 'Add at least one document before submitting the tender');
    if (approved < total) throw new ApiError(400, `All documents must be approved first (${approved} of ${total} approved)`);
  }

  const from = tender.status;
  tender.status = status;
  await tender.save();

  await logActivity({ entityType: 'Tender', entityId: tender._id, tender: tender._id, action: 'STATUS_CHANGED', label: tender.title, from, to: status, note, by: req.user._id });
  await notifyUsers(
    [tender.createdBy, ...tender.assignedTo].map(String).filter((id) => id !== String(req.user._id)),
    { title: `Tender marked ${status}`, message: tender.title, kind: 'status', link: `/tenders/${tender._id}` }
  );
  res.json({ tender: decorateTender(tender) });
}

export async function deleteTender(req, res) {
  const tender = await getTenderOr404(req.params.id, req.user);
  if (req.user.role !== 'admin' && String(tender.createdBy) !== String(req.user._id)) {
    throw new ApiError(403, 'Only the creator or an admin can delete this tender');
  }

  const docs = await Document.find({ tender: tender._id }).select('file');
  await Promise.all(
    docs.filter((d) => d.file?.storedName).map((d) => fs.unlink(path.join(UPLOAD_DIR, d.file.storedName)).catch(() => {}))
  );
  await Document.deleteMany({ tender: tender._id });
  await tender.deleteOne();

  await logActivity({ entityType: 'Tender', entityId: tender._id, tender: tender._id, action: 'DELETED', label: tender.title, by: req.user._id });
  res.json({ message: 'Tender deleted' });
}
