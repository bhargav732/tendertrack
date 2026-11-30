import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { uploadSingle } from '../middleware/upload.js';
import * as v from '../utils/validators.js';
import * as auth from '../controllers/authController.js';
import * as tenders from '../controllers/tenderController.js';
import * as docs from '../controllers/documentController.js';
import { getStats } from '../controllers/dashboardController.js';
import * as misc from '../controllers/miscController.js';

const router = Router();

// Max 20 login/register attempts per 15 minutes per IP (slows down password guessing)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, message: { message: 'Too many attempts, try again later' } });

// Auth
router.post('/auth/register', authLimiter, validate(v.registerSchema), auth.register);
router.post('/auth/login', authLimiter, validate(v.loginSchema), auth.login);
router.post('/auth/logout', auth.logout);
router.get('/auth/me', protect, auth.me);
router.patch('/auth/me', protect, validate(v.profileSchema), auth.updateMe);

// Everything below needs a logged-in user
router.use(protect);

// Tenders
router.get('/tenders', tenders.listTenders);
router.get('/tenders/options', docs.tenderOptions);
router.post('/tenders', validate(v.tenderSchema), tenders.createTender);
router.get('/tenders/:id', tenders.getTender);
router.put('/tenders/:id', validate(v.tenderUpdateSchema), tenders.updateTender);
router.patch('/tenders/:id/status', validate(v.tenderStatusSchema), tenders.changeTenderStatus);
router.delete('/tenders/:id', tenders.deleteTender);

// Documents (multer runs first so multipart fields are in req.body before validation)
router.post('/tenders/:id/documents', uploadSingle, validate(v.documentSchema), docs.createDocument);
router.get('/documents', docs.listDocuments);
router.put('/documents/:id', validate(v.documentUpdateSchema), docs.updateDocument);
router.put('/documents/:id/file', uploadSingle, docs.uploadFile);
router.get('/documents/:id/file', docs.downloadFile);
router.patch('/documents/:id/status', validate(v.documentStatusSchema), docs.changeDocumentStatus);
router.delete('/documents/:id', docs.deleteDocument);

// Dashboard, activity, notifications
router.get('/dashboard/stats', getStats);
router.get('/activity', misc.listActivity);
router.get('/notifications', misc.listNotifications);
router.patch('/notifications/read-all', misc.markAllNotificationsRead);
router.patch('/notifications/:id/read', misc.markNotificationRead);

// Users
router.get('/users/options', misc.userOptions);
router.get('/users', authorize('admin'), misc.listUsers);
router.patch('/users/:id', authorize('admin'), validate(v.userUpdateSchema), misc.updateUser);

export default router;
