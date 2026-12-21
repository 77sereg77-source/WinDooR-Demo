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

async function orderHeroSlides(req, res) {
  const slides = await contentService.orderHeroSlides(req.body.ids);
  res.json({ slides });
}

module.exports = {
  getPages,
  getPageBySlug,
  getHeroSlides,
  getAllHeroSlides,
  updateHeroSlide,
  createHeroSlide,
  deleteHeroSlide,
  orderHeroSlides,
};
