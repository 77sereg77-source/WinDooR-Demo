'use strict';

const path = require('path');
const fs = require('fs').promises;
const contentService = require('../services/contentService');
const productService = require('../services/productService');
const config = require('../config');
const { AppError } = require('../utils/AppError');

const uploadDir = path.isAbsolute(config.upload.dir)
  ? config.upload.dir
  : path.join(config.rootDir, config.upload.dir);
const maxBytes = config.upload.maxFileSizeMb * 1024 * 1024;

// No SVG: it can carry scripts that would run on the site's own address.
const EXTENSIONS = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
};

async function ensureUploadDir() {
  await fs.mkdir(uploadDir, { recursive: true });
}

function mapMedia(media) {
  const file = path.basename(media.path);
  return { ...media, file, url: '/api/v1/uploads/' + file };
}

/** Where each uploaded file is shown: file name -> list of places. */
async function findUsage() {
  const [slides, products] = await Promise.all([contentService.getAllHeroSlides(), productService.list(false)]);
  const usage = new Map();
  const add = (image, place) => {
    if (!image) return;
    const file = path.basename(image);
    usage.set(file, [...(usage.get(file) || []), place]);
  };
  slides.forEach((s, i) => add(s.imageUrl, `Slide ${i + 1}`));
  products.forEach((p) => add(p.image, p.title));
  return usage;
}

async function list(req, res) {
  const [media, usage] = await Promise.all([contentService.getMediaList(500), findUsage()]);
  res.json({
    maxFileSizeMb: config.upload.maxFileSizeMb,
    media: media.map(mapMedia).map((m) => ({ ...m, usedIn: usage.get(m.file) || [] })),
  });
}

async function upload(req, res) {
  if (!req.file) throw new AppError(400, 'No file uploaded');
  const record = await contentService.createMediaRecord({
    // multer reads names as latin1; without this Cyrillic names turn into garbage
    filename: Buffer.from(req.file.originalname, 'latin1').toString('utf8'),
    path: path.join(config.upload.dir, req.file.filename).replace(/\\/g, '/'),
    mimeType: req.file.mimetype,
    size: req.file.size,
  });
  res.status(201).json({ media: { ...mapMedia(record), usedIn: [] } });
}

async function deleteMedia(req, res) {
  const media = mapMedia(await contentService.getMediaById(req.params.id));
  const places = (await findUsage()).get(media.file);
  if (places) throw new AppError(409, `This photo is in use: ${places.join(', ')}. Replace it there first.`);
  await fs.rm(path.join(uploadDir, media.file), { force: true });
  await contentService.deleteMedia(media.id);
  res.json({ ok: true });
}

module.exports = { list, upload, deleteMedia, ensureUploadDir, uploadDir, maxBytes, EXTENSIONS };
