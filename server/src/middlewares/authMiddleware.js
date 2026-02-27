'use strict';

const authService = require('../services/authService');
const { ApiError } = require('../utils/ApiError');

function requireAuth(req, res, next) {
  const token = req.cookies?.[authService.cookieName] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) {
    return next(new ApiError(401, 'Authentication required'));
  }
  const payload = authService.verifyToken(token);
  if (!payload) {
    return next(new ApiError(401, 'Invalid or expired token'));
  }
  req.user = { id: payload.sub, role: payload.role };
  next();
}

module.exports = { requireAuth };
