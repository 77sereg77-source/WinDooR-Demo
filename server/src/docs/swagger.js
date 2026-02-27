'use strict';

const pkg = require('../../package.json');

const swaggerDocument = {
  openapi: '3.0.0',
  info: {
    title: 'WinDooR PL API',
    version: pkg.version || '1.0.0',
  },
  servers: [
    { url: '/', description: 'Root' },
  ],
  paths: {
    '/health': {
      get: {
        tags: ['health'],
        summary: 'Health check',
        responses: {
          200: {
            description: 'Service healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'ok' },
                    database: { type: 'string', example: 'connected' },
                  },
                },
              },
            },
          },
          503: {
            description: 'Database unavailable',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status: { type: 'string', example: 'error' },
                    message: { type: 'string', example: 'Database unavailable' },
                  },
                },
              },
            },
          },
        },
      },
    },
    '/api/v1/contact': {
      post: {
        tags: ['contact'],
        summary: 'Create contact request',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: {
                  name: { type: 'string' },
                  phone: { type: 'string' },
                  email: { type: 'string', nullable: true },
                  message: { type: 'string', nullable: true },
                },
                required: ['name', 'phone'],
              },
            },
          },
        },
        responses: {
          200: {
            description: 'Created',
          },
          400: {
            description: 'Validation error',
          },
        },
      },
    },
    '/api/v1/admin/requests': {
      get: {
        tags: ['admin', 'contact'],
        summary: 'List contact requests',
        parameters: [
          {
            name: 'status',
            in: 'query',
            required: false,
            schema: { type: 'string', example: 'new' },
          },
          {
            name: 'search',
            in: 'query',
            required: false,
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'List of requests',
          },
          401: {
            description: 'Unauthorized',
          },
        },
      },
    },
  },
};

module.exports = swaggerDocument;

