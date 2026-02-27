'use strict';

const { ApiError } = require('../utils/ApiError');

function validate(schema, source = 'body') {
  return (req, res, next) => {
    const data = source === 'body' ? req.body : req.query;
    const result = schema.safeParse(data);
    if (result.success) {
      if (source === 'body') req.body = result.data;
      return next();
    }
    const first = result.error.errors[0];
    const message = first?.message || 'Validation failed';
    const details = result.error.flatten();
    next(new ApiError(400, message, details));
  };
}

module.exports = { validate };
