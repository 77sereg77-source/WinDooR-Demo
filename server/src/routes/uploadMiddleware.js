'use strict';

const multer = require('multer');
const crypto = require('crypto');
const { uploadDir, maxBytes, EXTENSIONS } = require('../controllers/uploadController');
const { AppError } = require('../utils/AppError');
const config = require('../config');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  // The extension comes from the allowed type, never from the sender, so a page cannot pose as a photo.
  filename: (_req, file, cb) => cb(null, crypto.randomBytes(16).toString('hex') + EXTENSIONS[file.mimetype]),
});

const single = multer({
  storage,
  limits: { fileSize: maxBytes },
  fileFilter: (_req, file, cb) => {
    if (EXTENSIONS[file.mimetype]) return cb(null, true);
    cb(new AppError(400, 'This file type is not supported. Use JPG, PNG, WebP or GIF.'));
  },
}).single('file');

function upload(req, res, next) {
  single(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') {
      return next(new AppError(400, `The file is larger than ${config.upload.maxFileSizeMb} MB.`));
    }
    if (err instanceof multer.MulterError) return next(new AppError(400, err.message));
    next(err);
  });
}

module.exports = { upload };
