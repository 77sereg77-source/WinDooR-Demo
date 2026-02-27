'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');
const authController = require('../controllers/authController');
const contentController = require('../controllers/contentController');
const uploadController = require('../controllers/uploadController');
const contactController = require('../controllers/contactController');
const productController = require('../controllers/productController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { validate } = require('../middlewares/validate');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { upload } = require('./uploadMiddleware');
const { loginBody } = require('../validators/auth');
const { createHeroSlideBody, updateHeroSlideBody } = require('../validators/heroSlides');
const { contactBody, updateStatusBody } = require('../validators/contact');
const { createProductBody, updateProductBody } = require('../validators/product');

const router = express.Router();
const config = require('../config');
const uploadDir = path.join(config.rootDir, config.upload.dir);

router.post('/auth/login', validate(loginBody), asyncHandler(authController.login));
router.post('/auth/logout', asyncHandler(authController.logout));
router.get('/auth/me', requireAuth, asyncHandler(authController.me));

router.get('/content/pages', asyncHandler(contentController.getPages));
router.get('/content/pages/:slug', asyncHandler(contentController.getPageBySlug));
router.get('/content/hero-slides', asyncHandler(contentController.getHeroSlides));

router.post('/contact', validate(contactBody), asyncHandler(contactController.submit));
router.get('/contact', requireAuth, asyncHandler(contactController.list));
router.delete('/contact/:id', requireAuth, asyncHandler(contactController.remove));
router.patch('/contact/:id/status', requireAuth, validate(updateStatusBody), asyncHandler(contactController.updateRequestStatus));

router.get('/products', asyncHandler(productController.list));
router.get('/products/:id', asyncHandler(productController.getOne));

router.get('/uploads/:filename', (req, res, next) => {
  const file = path.join(uploadDir, req.params.filename);
  if (!path.resolve(file).startsWith(path.resolve(uploadDir))) {
    return next(new AppError(400, 'Invalid path'));
  }
  if (!fs.existsSync(file)) {
    return next(new AppError(404, 'Not found'));
  }
  res.sendFile(file);
});

router.get('/admin/requests', requireAuth, asyncHandler(contactController.getRequests));
router.patch('/admin/requests/:id', requireAuth, validate(updateStatusBody), asyncHandler(contactController.updateRequestStatus));

router.get('/admin/products', requireAuth, asyncHandler(productController.adminList));
router.post('/admin/products', requireAuth, validate(createProductBody), asyncHandler(productController.adminCreate));
router.put('/admin/products/:id', requireAuth, validate(updateProductBody), asyncHandler(productController.adminUpdate));
router.delete('/admin/products/:id', requireAuth, asyncHandler(productController.adminDelete));

router.get('/admin/hero-slides', requireAuth, asyncHandler(contentController.getAllHeroSlides));
router.put('/admin/hero-slides/:id', requireAuth, validate(updateHeroSlideBody), asyncHandler(contentController.updateHeroSlide));
router.post('/admin/hero-slides', requireAuth, validate(createHeroSlideBody), asyncHandler(contentController.createHeroSlide));
router.delete('/admin/hero-slides/:id', requireAuth, asyncHandler(contentController.deleteHeroSlide));

router.get('/admin/media', requireAuth, asyncHandler(contentController.getMedia));
router.post('/admin/media', requireAuth, upload, asyncHandler(uploadController.upload));
router.delete('/admin/media/:id', requireAuth, asyncHandler(uploadController.deleteMedia));

module.exports = router;
