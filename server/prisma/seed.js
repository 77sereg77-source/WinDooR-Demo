'use strict';

const bcrypt = require('bcryptjs');
const { PrismaClient } = require('@prisma/client');
const config = require('../src/config');
const logger = require('../src/utils/logger');
const { randomBytes } = require('crypto');

const prisma = new PrismaClient();

const defaultSlideUrls = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=70&w=2000',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&q=70&w=2000',
  'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=70&w=2000',
  'https://images.unsplash.com/photo-1511818966892-d7d671e672a2?auto=format&fit=crop&q=70&w=2000',
  'https://images.unsplash.com/photo-1600047509782-20d39509f26d?auto=format&fit=crop&q=70&w=2000',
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
