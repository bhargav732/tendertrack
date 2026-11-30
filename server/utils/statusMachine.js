// Allowed status moves and which roles may make them.
// Anything not listed here is rejected by the API, so a document can never skip review.

export const DOCUMENT_TRANSITIONS = {
  Pending: { Submitted: ['user', 'admin'] },
  Submitted: { 'Under Review': ['admin'], Pending: ['user', 'admin'] }, // Pending = withdraw before review starts
  'Under Review': { Approved: ['admin'], Rejected: ['admin'] },
  Rejected: { Pending: ['user', 'admin'] },
  Approved: {}
};

export const TENDER_TRANSITIONS = {
  Draft: { 'In Progress': ['user', 'admin'] },
  'In Progress': { Submitted: ['user', 'admin'], Draft: ['user', 'admin'] },
  Submitted: { Won: ['admin'], Lost: ['admin'], 'In Progress': ['admin'] },
  Won: {},
  Lost: {}
};

function check(table, from, to, role) {
  if (from === to) return { ok: false, reason: `Already ${to}` };
  const allowedRoles = table[from]?.[to];
  if (!allowedRoles) return { ok: false, reason: `Cannot move from "${from}" to "${to}"` };
  if (!allowedRoles.includes(role)) return { ok: false, reason: `Only an admin can move to "${to}"`, forbidden: true };
  return { ok: true };
}

export const canMoveDocument = (from, to, role) => check(DOCUMENT_TRANSITIONS, from, to, role);
export const canMoveTender = (from, to, role) => check(TENDER_TRANSITIONS, from, to, role);

export const nextDocumentStatuses = (from, role) =>
  Object.entries(DOCUMENT_TRANSITIONS[from] || {})
    .filter(([, roles]) => roles.includes(role))
    .map(([to]) => to);

export const nextTenderStatuses = (from, role) =>
  Object.entries(TENDER_TRANSITIONS[from] || {})
    .filter(([, roles]) => roles.includes(role))
    .map(([to]) => to);
