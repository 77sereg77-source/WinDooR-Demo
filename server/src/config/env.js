'use strict';

const logger = require('../utils/logger');

const REQUIRED_KEYS = ['PORT', 'DATABASE_URL', 'JWT_SECRET', 'ADMIN_EMAIL'];

function validateEnv() {
  const missing = REQUIRED_KEYS.filter((key) => {
    const value = process.env[key];
    return value === undefined || value === null || String(value).trim() === '';
  });

  if (!missing.length) return;

  logger.fatal({ missing }, 'Missing required environment variables');
  process.exit(1);
}

validateEnv();

// A public site must not run with the secret published in .env.example
if (process.env.HTTPS_ONLY === 'true' && process.env.JWT_SECRET.length < 32) {
  logger.fatal('JWT_SECRET must be at least 32 characters. Generate one: openssl rand -hex 32');
  process.exit(1);
}

module.exports = { validateEnv };

