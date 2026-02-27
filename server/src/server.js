'use strict';

const app = require('./app');
const config = require('./config');
const { bootstrap } = require('./bootstrap');
const logger = require('./utils/logger');
const { prisma } = require('./utils/db');

let server = null;

function start() {
  return bootstrap()
    .then(() => {
      server = app.listen(config.port, () => {
        logger.info({ port: config.port }, 'Server listening');
      });
      server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          logger.fatal({ port: config.port }, 'Port in use');
        } else {
          logger.fatal({ err: err.message }, 'Server error');
        }
        process.exit(1);
      });
      setupGracefulShutdown();
      return server;
    })
    .catch((err) => {
      logger.fatal({ err: err.message }, 'Bootstrap failed');
      process.exit(1);
    });
}

function setupGracefulShutdown() {
  const shutdown = (signal) => {
    logger.info({ signal }, 'Shutdown signal received');
    if (!server) return process.exit(0);
    server.close((err) => {
      if (err) {
        logger.fatal({ err: err.message }, 'Error closing server');
        process.exit(1);
      }
      prisma.$disconnect().then(() => {
        logger.info('Server and database connections closed');
        process.exit(0);
      }).catch((disconnectErr) => {
        logger.fatal({ err: disconnectErr.message }, 'Error disconnecting database');
        process.exit(1);
      });
    });
    setTimeout(() => {
      logger.fatal('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

start();
