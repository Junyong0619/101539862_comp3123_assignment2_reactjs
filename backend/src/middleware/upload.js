const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const AppError = require('../utils/AppError');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, '..', '..', 'uploads');

// allowed MIME type -> file extension we will use
const ALLOWED_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
        const ext = ALLOWED_TYPES[file.mimetype];
        cb(null, crypto.randomUUID() + ext);
    },
});

function fileFilter(req, file, cb) {
   if (ALLOWED_TYPES[file.mimetype]) {
    cb(null, true);
  } else {
    cb(new AppError(400, 'Only JPEG, PNG and WebP images are allowed'));
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

function removePicture(picturePath) {
  if (!picturePath) return;
  fs.unlink(path.join(UPLOAD_DIR, path.basename(picturePath)), () => {});
}

module.exports = { upload, UPLOAD_DIR, removePicture };