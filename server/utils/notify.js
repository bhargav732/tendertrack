import Notification from '../models/Notification.js';
import User from '../models/User.js';

export async function notifyUsers(userIds, { title, message, kind = 'info', link = '' }) {
  const unique = [...new Set(userIds.filter(Boolean).map(String))];
  if (!unique.length) return;
  await Notification.insertMany(unique.map((user) => ({ user, title, message, kind, link })));
}

export async function notifyAdmins(payload, exceptUserId) {
  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  const ids = admins.map((a) => String(a._id)).filter((id) => id !== String(exceptUserId));
  return notifyUsers(ids, payload);
}
