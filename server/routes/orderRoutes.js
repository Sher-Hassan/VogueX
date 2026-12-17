import express from 'express';
import {
  createOrder,
  getMyOrders,
  getOrders,
  getOrderStats,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect } from '../middleware/protect.js';
import admin from '../middleware/admin.js';

const router = express.Router();

router.post('/', protect, createOrder);
router.get('/mine', protect, getMyOrders);

router.get('/stats', protect, admin, getOrderStats);
router.get('/', protect, admin, getOrders);
router.put('/:id/status', protect, admin, updateOrderStatus);

export default router;
