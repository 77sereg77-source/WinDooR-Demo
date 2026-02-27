'use strict';

const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const { uploadDir, maxBytes } = require('../controllers/uploadController');

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname) || '.bin';
    const name = crypto.randomBytes(16).toString('hex') + ext;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: maxBytes },
});

module.exports = { upload: upload.single('file') };
