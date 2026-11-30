import ActivityLog from '../models/ActivityLog.js';

export default function logActivity({ entityType, entityId, tender, action, label, from, to, note, by }) {
  // Logging must never break the request that triggered it
  return ActivityLog.create({ entityType, entityId, tender, action, label, from, to, note, by }).catch((err) =>
    console.error('Activity log failed:', err.message)
  );
}
