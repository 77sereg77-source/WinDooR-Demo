'use strict';

const path = require('path');
const fs = require('fs');
const config = require('./config');
const uploadController = require('./controllers/uploadController');
const logger = require('./utils/logger');

const siteRoot = config.client.site;
const adminRoot = config.client.admin;

function checkPaths() {
  const missing = [];
  if (!fs.existsSync(siteRoot)) missing.push('client/site');
  if (!fs.existsSync(adminRoot)) missing.push('client/admin');
  if (!fs.existsSync(path.join(adminRoot, 'index.html'))) missing.push('client/admin/index.html');
  if (missing.length) {
    throw new Error('Missing paths: ' + missing.join(', '));
  }
}

async function bootstrap() {
  await uploadController.ensureUploadDir();
  checkPaths();
  logger.debug('Bootstrap complete');
}

module.exports = { bootstrap, checkPaths };
