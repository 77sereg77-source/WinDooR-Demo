'use strict';

const { z } = require('zod');

const contactBody = z.object({
  name: z.string().min(1, 'Name is required').max(200).transform(function (s) { return s.trim(); }),
  phone: z.string().max(50).transform(function (s) { return (s != null && String(s).trim()) ? String(s).trim() : '-'; }),
  email: z.preprocess(function (v) { return (v === '' || v == null) ? undefined : v; }, z.string().email('Invalid email').max(200).optional()),
  message: z.preprocess(function (v) { return (v === '' || v == null) ? undefined : v; }, z.string().max(2000).optional()),
});

const updateRequestBody = z.object({
  status: z.enum(['new', 'in_progress', 'done']).optional(),
  note: z.string().max(5000).transform((s) => s.trim() || null).optional(),
}).refine((data) => Object.keys(data).length > 0, { message: 'At least one field required' });

module.exports = { contactBody, updateRequestBody };
