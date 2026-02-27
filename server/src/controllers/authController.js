'use strict';

const authService = require('../services/authService');

async function login(req, res) {
  const { email, password } = req.body;
  const { user, token, cookieOptions } = await authService.login(email, password);
  res.cookie(authService.cookieName, token, cookieOptions);
  res.json({ user });
}

function logout(req, res) {
  res.clearCookie(authService.cookieName, { path: '/' });
  res.json({ ok: true });
}

async function me(req, res) {
  const user = await authService.me(req.user.id);
  res.json({ user });
}

module.exports = { login, logout, me };
