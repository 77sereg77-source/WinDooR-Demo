'use strict';

const { ApiError } = require('../utils/ApiError');

function notFoundHandler(req, res, next) {
  next(new ApiError(404, 'Not found'));
}

module.exports = { notFoundHandler };
