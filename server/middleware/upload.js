import multer from 'multer';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { ALLOWED_MIME_TYPES, MAX_FILE_SIZE } from '../config/constants.js';
import ApiError from '../utils/ApiError.js';

export const UPLOAD_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'uploads');

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  // Random name on disk: users can never guess or overwrite another file
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`)
});

export const uploadSingle = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new ApiError(400, 'Only PDF, JPG and PNG files are allowed'));
  }
}).single('file');
