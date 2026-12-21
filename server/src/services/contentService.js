'use strict';

const { ApiError } = require('../utils/ApiError');
const sectionService = require('./sectionService');
const { prisma } = require('../utils/db');

async function getPages() {
  return prisma.page.findMany({
    orderBy: { slug: 'asc' },
    include: {
      sections: { orderBy: { sortOrder: 'asc' } },
    },
  });
}

async function getPageBySlug(slug) {
  const page = await prisma.page.findUnique({
    where: { slug },
    include: {
      sections: { orderBy: { sortOrder: 'asc' } },
    },
  });
  if (!page) throw new ApiError(404, 'Page not found');
  return page;
}

async function getHeroSlides() {
  return sectionService.getHeroSlides();
}

async function getAllHeroSlides() {
  return sectionService.getAllHeroSlides();
}

async function updateHeroSlide(id, data) {
  return sectionService.updateHeroSlide(id, data);
}

async function createHeroSlide(data) {
  return sectionService.createHeroSlide(data);
}

async function deleteHeroSlide(id) {
  return sectionService.deleteHeroSlide(id);
}

async function orderHeroSlides(ids) {
  return sectionService.orderHeroSlides(ids);
}

async function getSections(pageId) {
  return prisma.section.findMany({
    where: { pageId },
    orderBy: { sortOrder: 'asc' },
  });
}

async function upsertSection(pageId, key, data) {
  const page = await prisma.page.findUnique({ where: { id: pageId } });
  if (!page) throw new ApiError(404, 'Page not found');
  return prisma.section.upsert({
    where: { pageId_key: { pageId, key } },
    create: {
      pageId,
      key,
      type: data.type || 'text',
      content: data.content ?? {},
      sortOrder: data.sortOrder ?? 0,
    },
    update: {
      type: data.type,
      content: data.content,
      sortOrder: data.sortOrder,
    },
  });
}

async function getMediaList(limit = 100) {
  return prisma.media.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
}

async function getMediaById(id) {
  const media = await prisma.media.findUnique({ where: { id } });
  if (!media) throw new ApiError(404, 'Media not found');
  return media;
}

async function createMediaRecord(data) {
  return prisma.media.create({
    data: {
      filename: data.filename,
      path: data.path,
      mimeType: data.mimeType,
      size: data.size ?? null,
      alt: data.alt ?? null,
    },
  });
}

async function deleteMedia(id) {
  await prisma.media.delete({ where: { id } });
  return { ok: true };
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
  getSections,
  upsertSection,
  getMediaList,
  getMediaById,
  createMediaRecord,
  deleteMedia,
};
