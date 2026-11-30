import mongoose from 'mongoose';
import { TENDER_CATEGORIES, TENDER_STATUSES } from '../config/constants.js';

const tenderSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    referenceNo: { type: String, required: true, unique: true, uppercase: true, trim: true },
    organization: { type: String, required: true, trim: true },
    category: { type: String, enum: TENDER_CATEGORIES, default: 'Other' },
    estimatedValue: { type: Number, min: 0, default: 0 },
    submissionDeadline: { type: Date, required: true },
    description: { type: String, trim: true, default: '' },
    status: { type: String, enum: TENDER_STATUSES, default: 'Draft' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }]
  },
  { timestamps: true }
);

tenderSchema.index({ createdBy: 1 });
tenderSchema.index({ assignedTo: 1 });
tenderSchema.index({ submissionDeadline: 1, status: 1 });

export default mongoose.model('Tender', tenderSchema);
