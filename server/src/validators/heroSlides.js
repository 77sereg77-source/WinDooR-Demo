'use strict';

const { z } = require('zod');

const createHeroSlideBody = z.object({
  imageUrl: z.union([z.string().url(), z.literal('')]).optional(),
  sortOrder: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
});

const updateHeroSlideBody = z.object({
  imageUrl: z.string().url('Invalid image URL').optional(),
  sortOrder: z.number().int().min(0).optional(),
  active: z.boolean().optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'At least one field required' });

module.exports = { createHeroSlideBody, updateHeroSlideBody };
