'use strict';

const pino = require('pino');

const env = process.env.NODE_ENV || 'development';

const logger = pino({
  level: process.env.LOG_LEVEL || (env === 'production' ? 'info' : 'debug'),
  ...(env !== 'production' && {
    transport: { target: 'pino-pretty', options: { colorize: true } },
  }),
});

module.exports = logger;
