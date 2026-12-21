'use strict';

const express = require('express');
const path = require('path');
const fs = require('fs');
const authController = require('../controllers/authController');
const contentController = require('../controllers/contentController');
const uploadController = require('../controllers/uploadController');
const contactController = require('../controllers/contactController');
const productController = require('../controllers/productController');
const statsController = require('../controllers/statsController');
const { requireAuth } = require('../middlewares/authMiddleware');
const { passwordLimiter } = require('../middlewares/rateLimit');
const { validate } = require('../middlewares/validate');
const { AppError } = require('../utils/AppError');
const { asyncHandler } = require('../utils/asyncHandler');
const { upload } = require('./uploadMiddleware');
const { loginBody, passwordBody } = require('../validators/auth');
const { createHeroSlideBody, updateHeroSlideBody, orderHeroSlidesBody } = require('../validators/heroSlides');
const { contactBody, updateRequestBody } = require('../validators/contact');
const { viewBody } = require('../validators/stats');
const { createProductBody, updateProductBody } = require('../validators/product');

const router = express.Router();
const { uploadDir } = uploadController;

router.post('/auth/login', passwordLimiter, validate(loginBody), asyncHandler(authController.login));
router.post('/auth/logout', asyncHandler(authController.logout));
router.get('/auth/me', requireAuth, authController.me);
router.post('/auth/password', passwordLimiter, requireAuth, validate(passwordBody), asyncHandler(authController.changePassword));

router.get('/content/pages', asyncHandler(contentController.getPages));
router.get('/content/pages/:slug', asyncHandler(contentController.getPageBySlug));
router.get('/content/hero-slides', asyncHandler(contentController.getHeroSlides));

router.post('/contact', validate(contactBody), asyncHandler(contactController.submit));
router.post('/stats/view', validate(viewBody), asyncHandler(statsController.recordView));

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

router.get('/admin/stats', requireAuth, asyncHandler(statsController.getStats));

router.get('/admin/requests', requireAuth, asyncHandler(contactController.getRequests));
router.patch('/admin/requests/:id', requireAuth, validate(updateRequestBody), asyncHandler(contactController.updateRequest));
router.delete('/admin/requests/:id', requireAuth, asyncHandler(contactController.remove));

router.get('/admin/products', requireAuth, asyncHandler(productController.adminList));
router.post('/admin/products', requireAuth, validate(createProductBody), asyncHandler(productController.adminCreate));
router.put('/admin/products/:id', requireAuth, validate(updateProductBody), asyncHandler(productController.adminUpdate));
router.delete('/admin/products/:id', requireAuth, asyncHandler(productController.adminDelete));

router.get('/admin/hero-slides', requireAuth, asyncHandler(contentController.getAllHeroSlides));
router.put('/admin/hero-slides/order', requireAuth, validate(orderHeroSlidesBody), asyncHandler(contentController.orderHeroSlides));
router.put('/admin/hero-slides/:id', requireAuth, validate(updateHeroSlideBody), asyncHandler(contentController.updateHeroSlide));
router.post('/admin/hero-slides', requireAuth, validate(createHeroSlideBody), asyncHandler(contentController.createHeroSlide));
router.delete('/admin/hero-slides/:id', requireAuth, asyncHandler(contentController.deleteHeroSlide));

router.get('/admin/media', requireAuth, asyncHandler(uploadController.list));
router.post('/admin/media', requireAuth, upload, asyncHandler(uploadController.upload));
router.delete('/admin/media/:id', requireAuth, asyncHandler(uploadController.deleteMedia));

module.exports = router;
