import nodemailer from 'nodemailer';

let transporter = null;
if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

// Without SMTP settings the email is printed to the console instead of sent
export async function sendMail({ to, subject, html }) {
  if (!transporter) {
    console.log(`[mail:console] to=${to} | ${subject}`);
    return;
  }
  try {
    await transporter.sendMail({ from: process.env.MAIL_FROM || 'TenderTrack <no-reply@tendertrack.app>', to, subject, html });
  } catch (err) {
    console.error('Email failed:', err.message);
  }
}
