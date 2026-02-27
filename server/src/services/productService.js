'use strict';

const { ApiError } = require('../utils/ApiError');
const { prisma } = require('../utils/db');

function buildWhere(activeOnly) {
  if (activeOnly) return { isActive: true };
  return {};
}

async function list(activeOnly = true) {
  return prisma.product.findMany({
    where: buildWhere(activeOnly),
    orderBy: { createdAt: 'desc' },
  });
}

async function getById(id) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, 'Product not found');
  return product;
}

async function create(data) {
  return prisma.product.create({
    data: {
      title: data.title,
      description: data.description ?? null,
      price: Number(data.price),
      image: data.image ?? null,
      isActive: data.isActive !== false,
    },
  });
}

async function update(id, data) {
  await getById(id);
  return prisma.product.update({
    where: { id },
    data: {
      ...(data.title != null && { title: data.title }),
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.price != null && { price: Number(data.price) }),
      ...(data.image !== undefined && { image: data.image || null }),
      ...(data.isActive !== undefined && { isActive: !!data.isActive }),
    },
  });
}

async function remove(id) {
  await getById(id);
  await prisma.product.delete({ where: { id } });
  return { ok: true };
}

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
};
