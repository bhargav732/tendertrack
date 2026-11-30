import { z } from 'zod';
import { DOCUMENT_STATUSES, DOCUMENT_TYPES, TENDER_CATEGORIES, TENDER_STATUSES } from '../config/constants.js';

const objectId = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid ID');
const date = z.coerce.date({ error: 'Enter a valid date' });

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(60),
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(72),
  department: z.string().trim().max(60).optional().default('')
});

export const loginSchema = z.object({
  email: z.email('Enter a valid email').trim().toLowerCase(),
  password: z.string().min(1, 'Password is required')
});

export const profileSchema = z
  .object({
    name: z.string().trim().min(2).max(60).optional(),
    department: z.string().trim().max(60).optional(),
    currentPassword: z.string().optional(),
    newPassword: z.string().min(6, 'New password must be at least 6 characters').max(72).optional()
  })
  .refine((v) => !v.newPassword || v.currentPassword, { message: 'Enter your current password', path: ['currentPassword'] });

export const tenderSchema = z.object({
  title: z.string().trim().min(3, 'Title is too short').max(150),
  referenceNo: z.string().trim().min(2, 'Reference no. is required').max(40),
  organization: z.string().trim().min(2, 'Organization is required').max(120),
  category: z.enum(TENDER_CATEGORIES).default('Other'),
  estimatedValue: z.coerce.number().min(0, 'Value cannot be negative').default(0),
  submissionDeadline: date,
  description: z.string().trim().max(1000).optional().default(''),
  assignedTo: z.array(objectId).optional().default([])
});

export const tenderUpdateSchema = tenderSchema.partial();

export const tenderStatusSchema = z.object({
  status: z.enum(TENDER_STATUSES),
  note: z.string().trim().max(300).optional().default('')
});

export const documentSchema = z.object({
  name: z.string().trim().min(2, 'Document name is required').max(120),
  type: z.enum(DOCUMENT_TYPES).default('Other'),
  deadline: date
});

export const documentUpdateSchema = documentSchema.partial();

export const documentStatusSchema = z
  .object({
    status: z.enum(DOCUMENT_STATUSES),
    remarks: z.string().trim().max(500).optional().default('')
  })
  .refine((v) => v.status !== 'Rejected' || v.remarks.length >= 5, {
    message: 'Please give a reason for rejection (at least 5 characters)',
    path: ['remarks']
  });

export const userUpdateSchema = z.object({
  role: z.enum(['user', 'admin']).optional(),
  isActive: z.boolean().optional()
});
