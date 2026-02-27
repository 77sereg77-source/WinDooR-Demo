'use strict';

const path = require('path');
const fs = require('fs').promises;
const contentService = require('../services/contentService');
const config = require('../config');
const { AppError } = require('../utils/AppError');

const uploadDir = path.isAbsolute(config.upload.dir)
  ? config.upload.dir
  : path.join(config.rootDir, config.upload.dir);
const maxBytes = config.upload.maxFileSizeMb * 1024 * 1024;

const ALLOWED_MIME = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
  'image/svg+xml',
];

async function ensureUploadDir() {
  await fs.mkdir(uploadDir, { recursive: true });
}

async function upload(req, res) {
  if (!req.file) {
    throw new AppError(400, 'No file uploaded');
  }
  if (!ALLOWED_MIME.includes(req.file.mimetype)) {
    throw new AppError(400, 'Invalid file type');
  }
  await ensureUploadDir();
  const relativePath = path.join(config.upload.dir, req.file.filename).replace(/\\/g, '/');
  const record = await contentService.createMediaRecord({
    filename: req.file.originalname || req.file.filename,
    path: relativePath,
    mimeType: req.file.mimetype,
    size: req.file.size,
    alt: req.body?.alt || null,
  });
  const url = `/api/v1/uploads/${req.file.filename}`;
  res.status(201).json({ media: { ...record, url } });
}

async function deleteMedia(req, res) {
  const media = await contentService.getMediaById(req.params.id);
  const fullPath = path.join(config.rootDir, media.path);
  try {
    await fs.unlink(fullPath);
  } catch (e) {
    if (e.code !== 'ENOENT') throw e;
  }
  await contentService.deleteMedia(media.id);
  res.json({ ok: true });
}

module.exports = { upload, deleteMedia, ensureUploadDir, uploadDir, maxBytes, ALLOWED_MIME };
