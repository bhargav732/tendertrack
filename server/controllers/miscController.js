import ActivityLog from '../models/ActivityLog.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';
import Tender from '../models/Tender.js';
import Document from '../models/Document.js';
import ApiError from '../utils/ApiError.js';
import { accessibleTenderIds, getTenderOr404 } from '../utils/access.js';
import { pagination, str, escapeRegex } from '../utils/query.js';
import { publicUser } from './authController.js';

// ---------- Activity ----------

// GET /api/activity?tender=<id>
export async function listActivity(req, res) {
  const { limit, skip, page } = pagination(req.query, 20);
  const filter = {};
  const tenderId = str(req.query.tender);

  if (tenderId) {
    await getTenderOr404(tenderId, req.user);
    filter.tender = tenderId;
  } else {
    const ids = await accessibleTenderIds(req.user);
    if (ids) filter.tender = { $in: ids };
  }

  const [items, total] = await Promise.all([
    ActivityLog.find(filter).sort({ at: -1 }).skip(skip).limit(limit).populate('by', 'name').lean(),
    ActivityLog.countDocuments(filter)
  ]);
  res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
}

// ---------- Notifications ----------

export async function listNotifications(req, res) {
  const [items, unread] = await Promise.all([
    Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(20).lean(),
    Notification.countDocuments({ user: req.user._id, isRead: false })
  ]);
  res.json({ items, unread });
}

export async function markNotificationRead(req, res) {
  const n = await Notification.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isRead: true }, { returnDocument: 'after' });
  if (!n) throw new ApiError(404, 'Notification not found');
  res.json({ notification: n });
}

export async function markAllNotificationsRead(req, res) {
  await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true });
  res.json({ message: 'All marked as read' });
}

// ---------- Users ----------

// GET /api/users/options - small list for "assign to" dropdowns (any logged-in user)
export async function userOptions(_req, res) {
  const users = await User.find({ isActive: true }).select('name email department').sort({ name: 1 }).lean();
  res.json({ items: users });
}

// GET /api/users - admin user management, with workload counts
export async function listUsers(req, res) {
  const { page, limit, skip } = pagination(req.query, 10);
  const filter = {};
  const search = str(req.query.search);
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ name: rx }, { email: rx }, { department: rx }];
  }

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: 1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter)
  ]);

  const userIds = users.map((u) => u._id);
  const [tenderCounts, docCounts] = await Promise.all([
    Tender.aggregate([{ $match: { createdBy: { $in: userIds } } }, { $group: { _id: '$createdBy', count: { $sum: 1 } } }]),
    Document.aggregate([{ $match: { uploadedBy: { $in: userIds } } }, { $group: { _id: '$uploadedBy', count: { $sum: 1 } } }])
  ]);
  const tMap = new Map(tenderCounts.map((r) => [String(r._id), r.count]));
  const dMap = new Map(docCounts.map((r) => [String(r._id), r.count]));

  res.json({
    items: users.map((u) => ({ ...publicUser(u), tenders: tMap.get(String(u._id)) || 0, documents: dMap.get(String(u._id)) || 0 })),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit))
  });
}

// PATCH /api/users/:id { role?, isActive? }
export async function updateUser(req, res) {
  if (String(req.params.id) === String(req.user._id)) {
    throw new ApiError(400, 'You cannot change your own role or status');
  }
  const user = await User.findById(req.params.id);
  if (!user) throw new ApiError(404, 'User not found');

  // Never leave the system without an active admin
  const losingAdmin = user.role === 'admin' && (req.body.role === 'user' || req.body.isActive === false);
  if (losingAdmin && (await User.countDocuments({ role: 'admin', isActive: true })) <= 1) {
    throw new ApiError(400, 'There must be at least one active admin');
  }

  Object.assign(user, req.body);
  await user.save();
  res.json({ user: publicUser(user) });
}
