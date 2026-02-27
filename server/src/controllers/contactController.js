'use strict';

const contactRequestService = require('../services/contactRequestService');

async function submit(req, res) {
  const request = await contactRequestService.create(req.body);
  res.status(201).json({ success: true, id: request.id });
}

async function list(req, res) {
  const filters = {
    status: req.query.status || undefined,
  };
  const requests = await contactRequestService.getAll(filters);
  res.json({ requests });
}

async function getRequests(req, res) {
  const filters = {
    status: req.query.status || undefined,
    search: req.query.search || undefined,
    sort: req.query.sort || undefined,
  };
  const requests = await contactRequestService.list(filters);
  res.json({ requests });
}

async function updateRequestStatus(req, res) {
  const request = await contactRequestService.updateStatus(req.params.id, req.body.status);
  res.json({ request });
}

async function remove(req, res) {
  const result = await contactRequestService.deleteById(req.params.id);
  res.json(result);
}

module.exports = {
  submit,
  list,
  getRequests,
  updateRequestStatus,
  remove,
};
