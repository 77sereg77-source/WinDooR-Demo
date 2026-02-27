'use strict';

const { AppError } = require('./AppError');

class ApiError extends AppError {
  constructor(statusCode, message, details = null) {
    super(statusCode, message, details, true);
  }
}

module.exports = { ApiError };
