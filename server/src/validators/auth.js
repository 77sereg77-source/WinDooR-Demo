'use strict';

const { z } = require('zod');

const loginBody = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

const passwordBody = z.object({
  currentPassword: z.string().min(1, 'Enter your current password').max(200),
  // bcrypt only reads the first 72 bytes
  newPassword: z.string().min(10, 'The new password needs at least 10 characters')
    .refine((s) => Buffer.byteLength(s) <= 72, 'The new password is too long'),
});

module.exports = { loginBody, passwordBody };
