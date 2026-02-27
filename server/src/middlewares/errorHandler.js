'use strict';

const { AppError } = require('../utils/AppError');
const config = require('../config');
const logger = require('../utils/logger');

function sendError(res, statusCode, message, details = null) {
  const payload = { status: 'error', message };
  if (details != null) payload.details = details;
  res.status(statusCode).json(payload);
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.details);
  }

  const prismaCode = err.code;
  if (prismaCode === 'P2002') {
    return sendError(res, 409, 'Resource already exists');
  }
  if (prismaCode === 'P2025') {
    return sendError(res, 404, 'Record not found');
  }
  if (typeof prismaCode === 'string' && prismaCode.startsWith('P')) {
    logger.error({ err: { message: err.message, code: prismaCode } }, 'Prisma error');
    const message = config.env === 'production' ? 'Database error' : err.message;
    return sendError(res, 500, message);
  }

  logger.error(
    { err: { message: err.message }, method: req.method, path: req.path },
    'Unhandled error'
  );
  const status = err.statusCode ?? err.status ?? 500;
  const message =
    config.env === 'production' ? 'Internal server error' : (err.message || 'Internal server error');
  sendError(res, status, message);
}

module.exports = { errorHandler };
