'use strict';

const contentService = require('../services/contentService');

async function getPages(req, res) {
  const pages = await contentService.getPages();
  res.json({ pages });
}

async function getPageBySlug(req, res) {
  const page = await contentService.getPageBySlug(req.params.slug);
  res.json({ page });
}

async function getHeroSlides(req, res) {
  const slides = await contentService.getHeroSlides();
  res.json({ slides });
}

async function getAllHeroSlides(req, res) {
  const slides = await contentService.getAllHeroSlides();
  res.json({ slides });
}

async function updateHeroSlide(req, res) {
  const slide = await contentService.updateHeroSlide(req.params.id, req.body);
  res.json({ slide });
}

async function createHeroSlide(req, res) {
  const slide = await contentService.createHeroSlide(req.body);
  res.status(201).json({ slide });
}

async function deleteHeroSlide(req, res) {
  await contentService.deleteHeroSlide(req.params.id);
  res.json({ ok: true });
}

async function getMedia(req, res) {
  const limit = Math.min(parseInt(req.query.limit, 10) || 100, 200);
  const list = await contentService.getMediaList(limit);
  const path = require('path');
  const media = list.map((m) => ({
    ...m,
    url: '/api/v1/uploads/' + path.basename(m.path),
  }));
  res.json({ media });
}

module.exports = {
  getPages,
  getPageBySlug,
  getHeroSlides,
  getAllHeroSlides,
  updateHeroSlide,
  createHeroSlide,
  deleteHeroSlide,
  getMedia,
};
