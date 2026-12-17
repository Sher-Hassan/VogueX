import express from 'express';
import {
  getProducts,
  getCategoryCounts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  syncFromApi,
  getProductStats,
} from '../controllers/productController.js';
import { protect, optionalAuth } from '../middleware/protect.js';
import admin from '../middleware/admin.js';

const router = express.Router();

// Fixed paths (/stats, /categories, /sync) must come BEFORE /:id,
// otherwise Express would treat "stats" as a product id.
router.get('/stats', protect, admin, getProductStats);
router.get('/categories', getCategoryCounts);
router.post('/sync', protect, admin, syncFromApi);

router.get('/', optionalAuth, getProducts);
router.post('/', protect, admin, createProduct);

router.get('/:id', optionalAuth, getProductById);
router.put('/:id', protect, admin, updateProduct);
router.delete('/:id', protect, admin, deleteProduct);

export default router;
