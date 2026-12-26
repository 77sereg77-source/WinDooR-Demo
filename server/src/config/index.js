'use strict';

require('dotenv').config();
require('./env');

const path = require('path');
const fs = require('fs');

// Корень проекта: папка с client/ и server/
const serverDir = path.resolve(__dirname, '..');
const candidates = [
  path.resolve(serverDir, '..'),
  process.cwd(),
  path.resolve(process.cwd(), '..'),
];
function hasClient(dir) {
  return dir && fs.existsSync(path.join(dir, 'client'));
}
const rootDir = candidates.find(hasClient) || serverDir;

const env = process.env.NODE_ENV || 'development';

module.exports = {
  env,
  // Secure cookies and forced HTTPS. Safari refuses both on http://localhost,
  // so a production build running locally turns them off with HTTPS_ONLY=false.
  httpsOnly: process.env.HTTPS_ONLY ? process.env.HTTPS_ONLY === 'true' : env === 'production',
  port: parseInt(process.env.PORT, 10) || 3000,
  rootDir,
  client: {
    dir: path.join(rootDir, 'client'),
    site: path.join(rootDir, 'client', 'site'),
    admin: path.join(rootDir, 'client', 'admin'),
    api: path.join(rootDir, 'client', 'api'),
    assets: path.join(rootDir, 'client', 'assets'),
  },
  database: {
    url: process.env.DATABASE_URL,
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-change-in-production',
    cookieName: process.env.JWT_COOKIE_NAME || 'windoor_admin_token',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  admin: {
    email: process.env.ADMIN_EMAIL || 'admin@windoorpl.com',
    password: process.env.ADMIN_PASSWORD || 'admin',
  },
  upload: {
    dir: process.env.UPLOAD_DIR || 'uploads',
    maxFileSizeMb: parseInt(process.env.MAX_FILE_SIZE_MB, 10) || 10,
  },
};
