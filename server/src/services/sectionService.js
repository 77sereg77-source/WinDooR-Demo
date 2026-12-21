'use strict';

const { ApiError } = require('../utils/ApiError');
const { randomBytes } = require('crypto');
const { prisma } = require('../utils/db');

const HERO_PAGE_SLUG = 'home';
const HERO_SECTION_KEY = 'hero_slides';

function generateId() {
  return randomBytes(8).toString('hex');
}

async function getHomePage() {
  let page = await prisma.page.findUnique({ where: { slug: HERO_PAGE_SLUG } });
  if (!page) {
    page = await prisma.page.create({
      data: { slug: HERO_PAGE_SLUG, title: 'Home' },
    });
  }
  return page;
}

async function getHeroSection(pageId) {
  let section = await prisma.section.findUnique({
    where: { pageId_key: { pageId, key: HERO_SECTION_KEY } },
  });
  if (!section) {
    section = await prisma.section.create({
      data: {
        pageId,
        key: HERO_SECTION_KEY,
        type: 'hero_slides',
        content: { slides: [] },
        sortOrder: 0,
      },
    });
  }
  return section;
}

function getSlidesFromContent(content) {
  const slides = (content && content.slides) || [];
  return Array.isArray(slides) ? slides : [];
}

async function getHeroSlides() {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content).filter((s) => s.active !== false);
  return slides.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

async function getAllHeroSlides() {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content);
  return slides.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
}

async function updateHeroSlide(id, data) {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content);
  const index = slides.findIndex((s) => s.id === id);
  if (index === -1) throw new ApiError(404, 'Slide not found');
  slides[index] = { ...slides[index], ...data, id: slides[index].id };
  await prisma.section.update({
    where: { id: section.id },
    data: { content: { ...section.content, slides } },
  });
  return slides[index];
}

async function createHeroSlide(data) {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content);
  const newSlide = {
    id: generateId(),
    imageUrl: data.imageUrl || '',
    sortOrder: slides.reduce((max, s) => Math.max(max, s.sortOrder ?? 0), -1) + 1,
    active: data.active !== false,
  };
  slides.push(newSlide);
  slides.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
  await prisma.section.update({
    where: { id: section.id },
    data: { content: { ...section.content, slides } },
  });
  return newSlide;
}

async function deleteHeroSlide(id) {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content).filter((s) => s.id !== id);
  if (slides.length === getSlidesFromContent(section.content).length) {
    throw new ApiError(404, 'Slide not found');
  }
  await prisma.section.update({
    where: { id: section.id },
    data: { content: { ...section.content, slides } },
  });
  return { ok: true };
}

async function orderHeroSlides(ids) {
  const page = await getHomePage();
  const section = await getHeroSection(page.id);
  const slides = getSlidesFromContent(section.content);
  const byId = new Map(slides.map((s) => [s.id, s]));
  if (new Set(ids).size !== slides.length || ids.length !== slides.length || !ids.every((id) => byId.has(id))) {
    throw new ApiError(409, 'The slides have changed. Reload the page and try again.');
  }
  const ordered = ids.map((id, i) => ({ ...byId.get(id), sortOrder: i }));
  await prisma.section.update({
    where: { id: section.id },
    data: { content: { ...section.content, slides: ordered } },
  });
  return ordered;
}

module.exports = {
  getHeroSlides,
  getAllHeroSlides,
  updateHeroSlide,
  createHeroSlide,
  deleteHeroSlide,
  orderHeroSlides,
};
