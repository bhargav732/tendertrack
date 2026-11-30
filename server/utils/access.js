import Tender from '../models/Tender.js';
import ApiError from './ApiError.js';

// Mongo filter for the tenders a user may see: admins see everything, users see their own + assigned
export const tenderScope = (user) =>
  user.role === 'admin' ? {} : { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };

export async function accessibleTenderIds(user) {
  if (user.role === 'admin') return null; // null = no restriction
  const tenders = await Tender.find(tenderScope(user)).select('_id');
  return tenders.map((t) => t._id);
}

export async function getTenderOr404(id, user) {
  const tender = await Tender.findOne({ _id: id, ...tenderScope(user) });
  if (!tender) throw new ApiError(404, 'Tender not found');
  return tender;
}
