// Must match server/config/constants.js
export const TENDER_CATEGORIES = ['IT', 'Construction', 'Supply', 'Services', 'Consultancy', 'Other'];
export const TENDER_STATUSES = ['Draft', 'In Progress', 'Submitted', 'Won', 'Lost'];
export const DOCUMENT_TYPES = ['Certificate', 'Technical Bid', 'Financial Bid', 'EMD', 'Affidavit', 'Other'];
export const DOCUMENT_STATUSES = ['Pending', 'Submitted', 'Under Review', 'Approved', 'Rejected'];

// MUI palette color for every status (used by chips, dots and charts)
export const STATUS_COLOR = {
  // documents
  Pending: 'secondary',
  Submitted: 'primary',
  'Under Review': 'info',
  Approved: 'success',
  Rejected: 'error',
  // tenders
  Draft: 'secondary',
  'In Progress': 'warning',
  Won: 'success',
  Lost: 'error'
};

export const URGENCY_COLOR = {
  Overdue: 'error',
  Critical: 'error',
  Warning: 'warning',
  Safe: 'success',
  Done: 'secondary'
};

// Button labels for each status move, from the user's point of view
export const DOCUMENT_ACTION_LABEL = {
  Submitted: 'Submit for review',
  'Under Review': 'Start review',
  Approved: 'Approve',
  Rejected: 'Reject',
  Pending: 'Move back to pending'
};

export const TENDER_ACTION_LABEL = {
  'In Progress': 'Mark in progress',
  Submitted: 'Mark as submitted',
  Won: 'Mark as won',
  Lost: 'Mark as lost',
  Draft: 'Move back to draft'
};

export const MAX_FILE_MB = 5;
export const ACCEPTED_FILES = '.pdf,.jpg,.jpeg,.png';
