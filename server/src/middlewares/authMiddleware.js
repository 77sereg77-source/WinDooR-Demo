'use strict';

const authService = require('../services/authService');
const { ApiError } = require('../utils/ApiError');
const { asyncHandler } = require('../utils/asyncHandler');

const requireAuth = asyncHandler(async (req, res, next) => {
  const token = req.cookies?.[authService.cookieName] || req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) throw new ApiError(401, 'Authentication required');
  const user = await authService.getUserByToken(token);
  if (!user) throw new ApiError(401, 'Invalid or expired token');
  req.user = user;
  next();
});

module.exports = { requireAuth };
