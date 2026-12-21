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
    '/api/v1/admin/stats': {
      get: {
        tags: ['admin', 'stats'],
        summary: 'Visitors, page views and requests by day, with the previous period for comparison',
        parameters: [
          { name: 'days', in: 'query', required: false, schema: { type: 'integer', enum: [7, 30, 90], default: 30 } },
        ],
        responses: {
          200: { description: 'Statistics' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/api/v1/admin/hero-slides/order': {
      put: {
        tags: ['admin', 'slides'],
        summary: 'Save the order of slides',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                properties: { ids: { type: 'array', items: { type: 'string' } } },
                required: ['ids'],
              },
            },
          },
        },
        responses: {
          200: { description: 'Slides in the new order' },
          401: { description: 'Unauthorized' },
          409: { description: 'The list of slides has changed meanwhile' },
        },
      },
    },
  },
};

module.exports = swaggerDocument;

