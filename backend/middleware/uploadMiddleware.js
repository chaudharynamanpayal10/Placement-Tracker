const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const config = require('../config/env');
const ApiError = require('../utils/ApiError');

const RESUME_DIR = path.resolve(__dirname, '..', 'uploads', 'resumes');
fs.mkdirSync(RESUME_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, RESUME_DIR);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}`;
    cb(null, `resume-${req.user._id}-${uniqueSuffix}.pdf`);
  },
});

const fileFilter = (req, file, cb) => {
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfExt = path.extname(file.originalname || '').toLowerCase() === '.pdf';
  if (!isPdfMime || !isPdfExt) {
    return cb(new ApiError(400, 'Only PDF files are allowed for resume uploads.'), false);
  }
  return cb(null, true);
};

const uploadResume = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxResumeSizeMB * 1024 * 1024,
  },
});

function verifyPdfSignature(filePath) {
  const fd = fs.openSync(filePath, 'r');
  try {
    const buffer = Buffer.alloc(5);
    fs.readSync(fd, buffer, 0, 5, 0);
    return buffer.toString('utf8') === '%PDF-';
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = { uploadResume, verifyPdfSignature, RESUME_DIR };
