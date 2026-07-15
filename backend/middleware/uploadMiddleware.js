/**
 * Multer middleware — parses multipart/form-data and streams uploaded files to disk.
 *
 * Why Multer: browsers send file uploads as multipart bodies; Express does not parse
 * that format by itself. Multer writes files to disk (or memory) and puts metadata
 * on req.file / req.files while leaving text fields in req.body.
 *
 * Why disk storage: keeps Node memory low for large images; same pattern scales
 * to S3 by swapping storage engine later.
 */
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');
const multer = require('multer');

/** Absolute uploads directory — created at load so deploys do not fail on first upload */
const UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const ALLOWED_EXT = new Set(['.jpg', '.jpeg', '.png', '.webp']);
const ALLOWED_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);

/** Max file size — tune per hosting; keeps abuse and accidental huge uploads down */
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOAD_DIR);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const safeExt = ALLOWED_EXT.has(ext) ? ext : '.jpg';
    const unique = `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${safeExt}`;
    cb(null, unique);
  },
});

/**
 * fileFilter runs before save — rejects wrong types early with a clear error.
 * We check both extension and MIME type; MIME can be spoofed, extension helps UX.
 */
const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXT.has(ext) || !ALLOWED_MIME.has(file.mimetype)) {
    return cb(new Error('Only jpg, jpeg, png, and webp images are allowed'));
  }
  cb(null, true);
};

const uploadBookImage = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter,
});

/**
 * Turns Multer-specific errors into messages the global error handler can return.
 * Placed after the multer middleware in the route chain.
 */
const handleUploadError = (err, req, res, next) => {
  if (!err) {
    return next();
  }
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(400);
      return next(new Error(`Image too large — max ${MAX_FILE_BYTES / (1024 * 1024)} MB`));
    }
    res.status(400);
    return next(err);
  }
  res.status(400);
  return next(err);
};

module.exports = {
  UPLOAD_DIR,
  uploadBookImage,
  handleUploadError,
  MAX_FILE_BYTES,
};
