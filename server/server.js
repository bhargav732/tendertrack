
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

// JWT configuration
if (!process.env.JWT_SECRET) {
  if (isProd) {
    throw new Error('JWT_SECRET must be set in production');
  }

  process.env.JWT_SECRET = 'dev-only-secret-change-me';
  console.log('Using development JWT secret');
}

// Create upload directory
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();

app.set('trust proxy', 1);


const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://tendertrack-mcvy.onrender.com'
];

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) {
      return callback(null, false);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, origin);
    }

    console.error('Blocked CORS origin:', origin);
    return callback(new Error('Origin not allowed by CORS'));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204
};

app.use(cors(corsOptions));

app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      upgradeInsecureRequests: null
    }
  }
}));

app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());
app.use(sanitize);

if (!isProd) {
  app.use(morgan('dev'));
}

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    time: new Date()
  });
});

// Admin reminder route
app.post(
  '/api/admin/run-reminders',
  protect,
  authorize('admin'),
  async (_req, res) => {
    res.json({ sent: await runReminders() });
  }
);

// API routes
app.use('/api', routes);

// Serve React frontend in production
const clientDist = path.join(__dirname, '..', 'client', 'dist');

if (isProd && fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));

  app.get(/^\/(?!api).*/, (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;

const { inMemory } = await connectDB();

if (inMemory) {
  const { seed } = await import('./seed.js');
  await seed({ quiet: true });
}

startReminderJob();

app.listen(PORT, () => {
  console.log(`TenderTrack API running on port ${PORT}`);
});
