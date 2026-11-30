export const ROLES = ['user', 'admin'];

export const TENDER_CATEGORIES = ['IT', 'Construction', 'Supply', 'Services', 'Consultancy', 'Other'];
export const TENDER_STATUSES = ['Draft', 'In Progress', 'Submitted', 'Won', 'Lost'];

export const DOCUMENT_TYPES = ['Certificate', 'Technical Bid', 'Financial Bid', 'EMD', 'Affidavit', 'Other'];
export const DOCUMENT_STATUSES = ['Pending', 'Submitted', 'Under Review', 'Approved', 'Rejected'];

// Days before a deadline when a reminder goes out
export const REMINDER_DAYS = [7, 3, 1];

export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_MIME_TYPES = ['application/pdf', 'image/jpeg', 'image/png'];
