'use strict';

const { z } = require('zod');

const loginBody = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

module.exports = { loginBody };
