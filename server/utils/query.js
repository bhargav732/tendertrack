// Helpers for reading list query-strings safely (values always forced to strings / numbers)

export const str = (v) => (typeof v === 'string' ? v.trim() : '');

export const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export function pagination(query, defaultLimit = 10) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(100, Math.max(1, parseInt(query.limit, 10) || defaultLimit));
  return { page, limit, skip: (page - 1) * limit };
}

// "a,b,c" -> ['a','b','c'] keeping only allowed values
export const listParam = (v, allowed) =>
  str(v)
    .split(',')
    .map((s) => s.trim())
    .filter((s) => allowed.includes(s));

export function sortParam(v, allowed, fallback) {
  const raw = str(v) || fallback;
  const field = raw.replace(/^-/, '');
  if (!allowed.includes(field)) return sortParam(fallback, allowed, fallback);
  return { [field]: raw.startsWith('-') ? -1 : 1, _id: 1 };
}

// ?from=2026-11-01&to=2026-11-30 -> { $gte, $lt } (to is inclusive), or null when absent/invalid
export function dateRange(query) {
  const from = new Date(str(query.from));
  const to = new Date(str(query.to));
  const range = {};
  if (str(query.from) && !Number.isNaN(from.getTime())) range.$gte = from;
  if (str(query.to) && !Number.isNaN(to.getTime())) range.$lt = new Date(to.getTime() + 24 * 60 * 60 * 1000);
  return Object.keys(range).length ? range : null;
}
