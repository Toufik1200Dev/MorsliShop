const express = require('express');
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
  trackClick,
  getProductAnalytics,
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/auth');
const { upload, uploadToCloudinary } = require('../middleware/upload');

const router = express.Router();

// Public routes
router.get('/', getProducts);
router.get('/:id', getProduct);
router.post('/:id/click', trackClick);
router.get('/:id/analytics', getProductAnalytics);

// Protected admin routes
router.post(
  '/',
  protect,
  admin,
  upload.array('images', 10), // Allow up to 10 images
  uploadToCloudinary,
  createProduct
);
router.put(
  '/:id',
  protect,
  admin,
  upload.array('images', 10), // Allow up to 10 images
  uploadToCloudinary,
  updateProduct
);
router.delete('/:id', protect, admin, deleteProduct);

module.exports = router;