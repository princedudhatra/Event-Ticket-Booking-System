const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { AppError } = require('../utils/ApiError');

const EVENT_IMAGES_DIR = path.resolve(__dirname, '../../event-title-images');
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'image/avif',
]);

function ensureImagesDir() {
  if (!fs.existsSync(EVENT_IMAGES_DIR)) {
    fs.mkdirSync(EVENT_IMAGES_DIR, { recursive: true });
  }
}

ensureImagesDir();

const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    ensureImagesDir();
    cb(null, EVENT_IMAGES_DIR);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
    const base = path
      .basename(file.originalname || 'event', ext)
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'event';
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e6)}`;
    cb(null, `${base}-${uniqueSuffix}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter(_req, file, cb) {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(new AppError('Only JPG, PNG, WEBP, GIF, or AVIF image files are allowed', 400));
      return;
    }
    cb(null, true);
  },
});

function uploadEventImage(req, res, next) {
  upload.single('image')(req, res, (err) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        next(new AppError('Image file size cannot exceed 5 MB', 400));
        return;
      }
      next(new AppError(err.message || 'Image upload failed', 400));
      return;
    }
    next(err);
  });
}

function attachEventImage(req, _res, next) {
  if (!req.body) {
    req.body = {};
  }
  if (req.file) {
    req.body.imageUrl = `/event-title-images/${req.file.filename}`;
  } else if (req.body.removeImage === true || req.body.removeImage === 'true') {
    req.body.imageUrl = '';
  }
  next();
}

function deleteStoredEventImage(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return;
  const prefix = '/event-title-images/';
  if (!imageUrl.startsWith(prefix)) return;

  const filename = path.basename(imageUrl.slice(prefix.length));
  if (!filename) return;

  const targetPath = path.resolve(EVENT_IMAGES_DIR, filename);
  if (!targetPath.startsWith(EVENT_IMAGES_DIR + path.sep)) return;

  fs.unlink(targetPath, (err) => {
    if (err && err.code !== 'ENOENT') {
      console.error('Failed to remove old event image:', err.message);
    }
  });
}

module.exports = {
  EVENT_IMAGES_DIR,
  uploadEventImage,
  attachEventImage,
  deleteStoredEventImage,
};
