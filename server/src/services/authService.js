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
  return startSession(user);
}

function startSession(user) {
  const token = signToken({ sub: user.id, role: user.role, v: user.tokenVersion });
  return {
    user: { id: user.id, email: user.email, role: user.role },
    token,
    cookieOptions: COOKIE_OPTIONS,
  };
}

/** The user behind a token, or null if it is invalid, expired or older than the last password change. */
async function getUserByToken(token) {
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: { id: true, email: true, role: true, tokenVersion: true },
  });
  if (!user || user.tokenVersion !== (payload.v ?? 0)) return null;
  return { id: user.id, email: user.email, role: user.role };
}

async function changePassword(userId, currentPassword, newPassword) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!(await bcrypt.compare(currentPassword, user.password))) {
    throw new ApiError(400, 'The current password is wrong');
  }
  const updated = await prisma.user.update({
    where: { id: userId },
    data: { password: await bcrypt.hash(newPassword, 12), tokenVersion: { increment: 1 } },
  });
  return startSession(updated);
}

module.exports = {
  login,
  getUserByToken,
  changePassword,
  cookieName: config.jwt.cookieName,
  cookieOptions: COOKIE_OPTIONS,
};
