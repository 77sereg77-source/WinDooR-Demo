'use strict';

const { ApiError } = require('../utils/ApiError');
const { prisma } = require('../utils/db');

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

async function list(filters) {
  const where = {};
  if (filters?.status) {
    where.status = filters.status;
  }
  if (filters?.search) {
    const q = filters.search;
    where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { phone: { contains: q, mode: 'insensitive' } },
    ];
  }

  const orderBy =
    filters?.sort === 'asc'
      ? { createdAt: 'asc' }
      : { createdAt: 'desc' };

  return prisma.contactRequest.findMany({
    where,
    orderBy,
  });
}

async function getAll(filters = {}) {
  const where = {};
  if (filters.status) {
    where.status = filters.status;
  }
  return prisma.contactRequest.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  });
}

async function updateStatus(id, status) {
  const allowed = ['new', 'in_progress', 'done'];
  if (!allowed.includes(status)) {
    throw new ApiError(400, 'Invalid status');
  }
  const numericId = Number(id);
  const req = await prisma.contactRequest.findUnique({ where: { id: numericId } });
  if (!req) throw new ApiError(404, 'Request not found');
  return prisma.contactRequest.update({
    where: { id: numericId },
    data: { status },
  });
}

async function deleteById(id) {
  const numericId = Number(id);
  const existing = await prisma.contactRequest.findUnique({ where: { id: numericId } });
  if (!existing) {
    throw new ApiError(404, 'Request not found');
  }
  await prisma.contactRequest.delete({ where: { id: numericId } });
  return { ok: true };
}

module.exports = {
  create,
  list,
  getAll,
  updateStatus,
  deleteById,
};
