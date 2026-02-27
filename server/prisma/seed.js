'use strict';

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const config = require('../src/config');
const logger = require('../src/utils/logger');
const { randomBytes } = require('crypto');

const prisma = new PrismaClient();

const defaultSlideUrls = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1920',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1920',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1920',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1920',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1920',
  'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?w=1920',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1920',
  'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1920',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1920',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=1920',
  'https://images.unsplash.com/photo-1600047509358-9dc75507daeb?w=1920',
  'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=1920',
  'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?w=1920',
  'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?w=1920',
  'https://images.unsplash.com/photo-1600047509782-20d39509f26d?w=1920',
  'https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=1920',
];

function generateId() {
  return randomBytes(8).toString('hex');
}

async function main() {
  const email = (config.admin.email || 'admin@windoorpl.com').toLowerCase();
  const hash = await bcrypt.hash(config.admin.password || 'admin', 12);
  await prisma.user.upsert({
    where: { email },
    update: {},
    create: { email, password: hash, role: 'admin' },
  });
  logger.info({ email }, 'Admin user ready');

  const page = await prisma.page.upsert({
    where: { slug: 'home' },
    update: {},
    create: { slug: 'home', title: 'Home' },
  });

  const existing = await prisma.section.findUnique({
    where: { pageId_key: { pageId: page.id, key: 'hero_slides' } },
  });
  if (!existing) {
    const slides = defaultSlideUrls.map((imageUrl, i) => ({
      id: generateId(),
      imageUrl,
      sortOrder: i,
      active: true,
    }));
    await prisma.section.create({
      data: {
        pageId: page.id,
        key: 'hero_slides',
        type: 'hero_slides',
        content: { slides },
        sortOrder: 0,
      },
    });
    logger.info({ count: slides.length }, 'Created hero_slides section');
  }
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    logger.fatal({ err: e }, 'Seed failed');
    process.exit(1);
  });
