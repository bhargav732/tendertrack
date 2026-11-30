const DAY = 24 * 60 * 60 * 1000;

// Statuses where the deadline no longer matters
export const DOC_DONE = ['Approved'];
export const TENDER_DONE = ['Submitted', 'Won', 'Lost'];

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

export const daysLeft = (deadline, now = new Date()) =>
  Math.round((startOfDay(deadline) - startOfDay(now)) / DAY);

// Done | Overdue | Critical (<=3 days) | Warning (<=7 days) | Safe
export function urgencyOf(deadline, status, doneStatuses = DOC_DONE, now = new Date()) {
  if (doneStatuses.includes(status)) return 'Done';
  const d = daysLeft(deadline, now);
  if (d < 0) return 'Overdue';
  if (d <= 3) return 'Critical';
  if (d <= 7) return 'Warning';
  return 'Safe';
}

export const addDays = (n, from = new Date()) => new Date(startOfDay(from).getTime() + n * DAY);
