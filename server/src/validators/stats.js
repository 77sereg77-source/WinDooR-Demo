'use strict';

const { z } = require('zod');

const viewBody = z.object({
  path: z.string().max(200),
  referrer: z.string().max(2000).optional(),
});

module.exports = { viewBody };
