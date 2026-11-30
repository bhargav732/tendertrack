import mongoose from 'mongoose';

const activityLogSchema = new mongoose.Schema({
  entityType: { type: String, enum: ['Tender', 'Document'], required: true },
  entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
  tender: { type: mongoose.Schema.Types.ObjectId, ref: 'Tender' }, // parent tender, so a tender's timeline includes its documents
  action: {
    type: String,
    enum: ['CREATED', 'UPDATED', 'STATUS_CHANGED', 'FILE_UPLOADED', 'DELETED'],
    required: true
  },
  label: { type: String, default: '' }, // tender title / document name at the time of the action
  from: { type: String, default: null },
  to: { type: String, default: null },
  note: { type: String, default: '' },
  by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  at: { type: Date, default: Date.now }
});

activityLogSchema.index({ tender: 1, at: -1 });
activityLogSchema.index({ at: -1 });

export default mongoose.model('ActivityLog', activityLogSchema);
