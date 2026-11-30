import cron from 'node-cron';
import Document from '../models/Document.js';
import User from '../models/User.js';
import { REMINDER_DAYS } from '../config/constants.js';
import { addDays, daysLeft } from '../utils/urgency.js';
import { notifyUsers } from '../utils/notify.js';
import { sendMail } from '../utils/mailer.js';

const OVERDUE_KEY = 0; // stored in remindersSent once the "overdue" notice has gone out

const emailHtml = (doc, left) => `
  <div style="font-family:Arial,sans-serif;font-size:14px;color:#262626">
    <h2 style="color:#1677ff;margin:0 0 12px">TenderTrack reminder</h2>
    <p><b>${doc.name}</b> for tender <b>${doc.tender.title}</b> (${doc.tender.referenceNo})</p>
    <p>${left < 0 ? `is <b style="color:#ff4d4f">overdue by ${-left} day(s)</b>.` : `is due in <b>${left} day(s)</b>.`}</p>
    <p>Current status: ${doc.status}</p>
  </div>`;

// Finds documents that crossed a reminder threshold (7, 3, 1 days, or overdue) and notifies the team once per threshold
export async function runReminders() {
  const maxDays = Math.max(...REMINDER_DAYS);
  const docs = await Document.find({
    status: { $ne: 'Approved' },
    deadline: { $gte: addDays(-1), $lt: addDays(maxDays + 1) }
  }).populate('tender', 'title referenceNo status createdBy assignedTo');

  let sent = 0;
  for (const doc of docs) {
    if (!doc.tender || ['Submitted', 'Won', 'Lost'].includes(doc.tender.status)) continue;

    const left = daysLeft(doc.deadline);
    // Smallest threshold that has been reached, e.g. 2 days left -> the "3 day" reminder
    const key = left < 0 ? OVERDUE_KEY : REMINDER_DAYS.filter((d) => left <= d).sort((a, b) => a - b)[0];
    if (key === undefined || doc.remindersSent.includes(key)) continue;

    const recipients = [doc.uploadedBy, doc.tender.createdBy, ...doc.tender.assignedTo].map(String);
    const title = left < 0 ? 'Document overdue' : left === 0 ? 'Document due today' : `Document due in ${left} day${left > 1 ? 's' : ''}`;
    await notifyUsers(recipients, { title, message: `${doc.name} · ${doc.tender.title}`, kind: 'reminder', link: `/tenders/${doc.tender._id}` });

    const users = await User.find({ _id: { $in: [...new Set(recipients)] }, isActive: true }).select('email');
    await Promise.all(users.map((u) => sendMail({ to: u.email, subject: `[TenderTrack] ${title}: ${doc.name}`, html: emailHtml(doc, left) })));

    // Mark this threshold and every larger one as sent, so a late run never sends stale reminders
    const covered = left < 0 ? [OVERDUE_KEY, ...REMINDER_DAYS] : REMINDER_DAYS.filter((d) => d >= key);
    doc.remindersSent = [...new Set([...doc.remindersSent, ...covered])];
    await doc.save();
    sent++;
  }
  return sent;
}

export function startReminderJob() {
  // Every day at 08:00 server time
  cron.schedule('0 8 * * *', async () => {
    try {
      const n = await runReminders();
      console.log(`[reminders] ${n} reminder(s) sent`);
    } catch (err) {
      console.error('[reminders] failed:', err.message);
    }
  });
}
