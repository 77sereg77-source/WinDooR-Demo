'use strict';

const { ApiError } = require('../utils/ApiError');
const { prisma } = require('../utils/db');

const STATUSES = ['new', 'in_progress', 'done'];

async function create(data) {
  return prisma.contactRequest.create({
    data: {
      name: data.name,
      phone: data.phone,
      email: data.email ?? null,
      message: data.message ?? null,
    },
  });
}

async function countByStatus() {
  const rows = await prisma.contactRequest.groupBy({ by: ['status'], _count: { _all: true } });
  const counts = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  rows.forEach((r) => { counts[r.status] = r._count._all; });
  return counts;
}

async function list({ status, search, sort, limit, offset }) {
  const where = {};
  if (STATUSES.includes(status)) where.status = status;
  if (search) {
    where.OR = ['name', 'phone', 'email', 'message', 'note'].map((field) => ({
      [field]: { contains: search, mode: 'insensitive' },
    }));
  }
  const direction = sort === 'asc' ? 'asc' : 'desc';
  const [requests, total, counts] = await Promise.all([
    prisma.contactRequest.findMany({
      where,
      orderBy: [{ createdAt: direction }, { id: direction }],
      take: limit,
      skip: offset,
    }),
    prisma.contactRequest.count({ where }),
    countByStatus(),
  ]);
  return { requests, total, counts };
}

function toId(id) {
  const number = Number(id);
  if (!Number.isInteger(number) || number < 1 || number > 2147483647) throw new ApiError(404, 'Request not found');
  return number;
}

// A missing record makes Prisma throw P2025, which the error handler answers with 404.
async function update(id, data) {
  return prisma.contactRequest.update({ where: { id: toId(id) }, data });
}

async function deleteById(id) {
  await prisma.contactRequest.delete({ where: { id: toId(id) } });
}

module.exports = { create, list, update, deleteById };
