import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Create uploads directory for AI files
const uploadsDir = path.join(__dirname, '..', 'uploads');
const audioDir = path.join(uploadsDir, 'audio');
const handbooksDir = path.join(uploadsDir, 'handbooks');

[uploadsDir, audioDir, handbooksDir].forEach(dir => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// ===========================================
// AUDIO FILE UPLOAD CONFIG
// ===========================================
const audioStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, audioDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || req.body.userId || 'unknown';
    const timestamp = Date.now();
    const ext = path.extname(file.originalname) || '.webm';
    cb(null, `audio_${userId}_${timestamp}${ext}`);
  }
});

const audioFilter = (req, file, cb) => {
  const allowedMimes = [
    'audio/webm',
    'audio/wav',
    'audio/mp3',
    'audio/mpeg',
    'audio/ogg',
    'audio/m4a',
    'audio/x-m4a',
    'audio/mp4'
  ];

  if (allowedMimes.includes(file.mimetype) || file.mimetype.startsWith('audio/')) {
    cb(null, true);
  } else {
    cb(new Error(`Invalid audio format. Allowed formats: webm, wav, mp3, ogg, m4a`), false);
  }
};

export const uploadAudio = multer({
  storage: audioStorage,
  fileFilter: audioFilter,
  limits: {
    fileSize: 25 * 1024 * 1024 // 25MB max for audio
  }
});

// ===========================================
// PDF/HANDBOOK UPLOAD CONFIG
// ===========================================
const handbookStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, handbooksDir);
  },
  filename: (req, file, cb) => {
    const userId = req.user?.id || req.body.userId || 'unknown';
    const timestamp = Date.now();
    const sanitizedName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '_');
    cb(null, `handbook_${userId}_${timestamp}_${sanitizedName}`);
  }
});

const pdfFilter = (req, file, cb) => {
  const allowedMimes = [
    'application/pdf',
    'application/x-pdf'
  ];

  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedMimes.includes(file.mimetype) || ext === '.pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed for handbooks'), false);
  }
};

export const uploadHandbook = multer({
  storage: handbookStorage,
  fileFilter: pdfFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB max for PDFs
  }
});

// ===========================================
// ERROR HANDLER
// ===========================================
export const handleAIUploadError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 25MB for audio, 50MB for PDFs.'
      });
    }
    return res.status(400).json({
      success: false,
      message: `Upload error: ${err.message}`
    });
  }
  
  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message
    });
  }
  
  next();
};

export default {
  uploadAudio,
  uploadHandbook,
  handleAIUploadError
};
