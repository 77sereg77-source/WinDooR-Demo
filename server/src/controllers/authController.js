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

function me(req, res) {
  res.json({ user: req.user });
}

async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const { token, cookieOptions } = await authService.changePassword(req.user.id, currentPassword, newPassword);
  res.cookie(authService.cookieName, token, cookieOptions);
  res.json({ ok: true });
}

module.exports = { login, logout, me, changePassword };
