'use strict';

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { prisma } = require('../utils/db');
const { ApiError } = require('../utils/ApiError');

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000,
  path: '/',
};

function signToken(payload) {
  return jwt.sign(
    payload,
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn }
  );
}

function verifyToken(token) {
  try {
    return jwt.verify(token, config.jwt.secret);
  } catch {
    return null;
  }
}

async function login(email, password) {
  const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) {
    throw new ApiError(401, 'Invalid email or password');
  }
  const token = signToken({ sub: user.id, role: user.role });
  return {
    user: { id: user.id, email: user.email, role: user.role },
    token,
    cookieOptions: COOKIE_OPTIONS,
  };
}

async function me(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, role: true },
  });
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  return user;
}

module.exports = {
  login,
  me,
  verifyToken,
  cookieName: config.jwt.cookieName,
  cookieOptions: COOKIE_OPTIONS,
};
