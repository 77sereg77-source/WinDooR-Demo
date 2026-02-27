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

module.exports = { validateEnv };

