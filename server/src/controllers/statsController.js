'use strict';

const statsService = require('../services/statsService');

const PERIODS = [7, 30, 90];

async function recordView(req, res) {
  await statsService.recordView({
    path: req.body.path,
    referrer: req.body.referrer,
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
    host: req.hostname,
  });
  res.status(204).end();
}

async function getStats(req, res) {
  const days = Number(req.query.days);
  res.json(await statsService.getStats(PERIODS.includes(days) ? days : 30));
}

module.exports = { recordView, getStats };
