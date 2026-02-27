'use strict';

const path = require('path');
const productService = require('../services/productService');

function imageUrl(product) {
  if (!product || !product.image) return null;
  const filename = path.basename(product.image);
  return '/api/v1/uploads/' + filename;
}

function mapProduct(p) {
  return { ...p, imageUrl: imageUrl(p) };
}

async function list(req, res) {
  const products = await productService.list(true);
  res.json({ products: products.map(mapProduct) });
}

async function getOne(req, res) {
  const product = await productService.getById(req.params.id);
  res.json({ product: mapProduct(product) });
}

async function adminList(req, res) {
  const products = await productService.list(false);
  res.json({ products: products.map(mapProduct) });
}

async function adminCreate(req, res) {
  const product = await productService.create(req.body);
  res.status(201).json({ product: mapProduct(product) });
}

async function adminUpdate(req, res) {
  const product = await productService.update(req.params.id, req.body);
  res.json({ product: mapProduct(product) });
}

async function adminDelete(req, res) {
  await productService.remove(req.params.id);
  res.json({ ok: true });
}

module.exports = {
  list,
  getOne,
  adminList,
  adminCreate,
  adminUpdate,
  adminDelete,
};
