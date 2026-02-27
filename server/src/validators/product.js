'use strict';

const { z } = require('zod');

const createProductBody = z.object({
  title: z.string().min(1, 'Title is required').max(300),
  description: z.string().max(5000).optional().nullable(),
  price: z.coerce.number().min(0),
  image: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
});

const updateProductBody = z.object({
  title: z.string().min(1).max(300).optional(),
  description: z.string().max(5000).optional().nullable(),
  price: z.coerce.number().min(0).optional(),
  image: z.string().max(500).optional().nullable(),
  isActive: z.boolean().optional(),
}).refine(function (data) { return Object.keys(data).length > 0; }, { message: 'At least one field required' });

module.exports = { createProductBody, updateProductBody };
