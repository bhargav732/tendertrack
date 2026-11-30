import './config/env.js';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { connectDB } from './config/db.js';
import routes from './routes/index.js';
import sanitize from './middleware/sanitize.js';
import { protect, authorize } from './middleware/auth.js';
import { notFound, errorHandler } from './middleware/error.js';
import { runReminders, startReminderJob } from './jobs/reminderJob.js';
import { UPLOAD_DIR } from './middleware/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isProd = process.env.NODE_ENV === 'production';

if (!process.env.JWT_SECRET) {
  if (isProd) throw new Error('JWT_SECRET must be set in production');
  process.env.JWT_SECRET = 'dev-only-secret-change-me';
  console.log('⚠  JWT_SECRET not set - using a development secret');
}

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
app.set('trust proxy', 1); // correct client IPs for rate limiting behind Render/Railway proxies

// upgrade-insecure-requests is turned off so the app also works over plain HTTP (e.g. on a college LAN)
app.use(helmet({ contentSecurityPolicy: { directives: { upgradeInsecureRequests: null } } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(sanitize);
if (!isProd) app.use(morgan('dev'));

app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date() }));
app.post('/api/admin/run-reminders', protect, authorize('admin'), async (_req, res) => {
  res.json({ sent: await runReminders() });
});
app.use('/api', routes);

// In production the Express server also serves the built React app (one deployment, same origin cookies)
const clientDist = path.join(__dirname, '..', 'client', 'dist');
if (isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get(/^\/(?!api).*/, (_req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const { inMemory } = await connectDB();
if (inMemory) {
  // Fresh in-memory database: load demo data so the app isn't empty
  const { seed } = await import('./seed.js');
  await seed({ quiet: true });
}
startReminderJob();
app.listen(PORT, () => console.log(`TenderTrack API running on http://localhost:${PORT}`));
