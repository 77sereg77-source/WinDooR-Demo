'use strict';

const contactRequestService = require('../services/contactRequestService');

const MAX_LIMIT = 5000;

async function submit(req, res) {
  const request = await contactRequestService.create(req.body);
  res.status(201).json({ success: true, id: request.id });
}

async function getRequests(req, res) {
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 50, 1), MAX_LIMIT);
  const offset = Math.max(parseInt(req.query.offset, 10) || 0, 0);
  res.json(await contactRequestService.list({
    status: req.query.status,
    search: String(req.query.search || '').trim(),
    sort: req.query.sort,
    limit,
    offset,
  }));
}

async function updateRequest(req, res) {
  const request = await contactRequestService.update(req.params.id, req.body);
  res.json({ request });
}

async function remove(req, res) {
  await contactRequestService.deleteById(req.params.id);
  res.json({ ok: true });
}

module.exports = { submit, getRequests, updateRequest, remove };
