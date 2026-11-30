import mongoose from 'mongoose';
import { DOCUMENT_STATUSES, DOCUMENT_TYPES } from '../config/constants.js';

const fileSchema = new mongoose.Schema(
  {
    storedName: String, // name on disk (random, never shown to users)
    originalName: String,
    size: Number,
    mimeType: String
  },
  { _id: false }
);

const documentSchema = new mongoose.Schema(
  {
    tender: { type: mongoose.Schema.Types.ObjectId, ref: 'Tender', required: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    type: { type: String, enum: DOCUMENT_TYPES, default: 'Other' },
    file: { type: fileSchema, default: null },
    deadline: { type: Date, required: true },
    status: { type: String, enum: DOCUMENT_STATUSES, default: 'Pending' },
    remarks: { type: String, trim: true, default: '' },
    remindersSent: { type: [Number], default: [] },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }
  },
  { timestamps: true }
);

documentSchema.index({ tender: 1 });
documentSchema.index({ deadline: 1, status: 1 });

export default mongoose.model('Document', documentSchema);
