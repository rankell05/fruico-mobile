import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderByRef,
  updateOrderStatus,
  deleteOrder
} from '../controllers/orderController.js';
import { authenticateToken } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', createOrder);
router.get('/', getOrders);
router.get('/:ref', getOrderByRef);
router.put('/:id', authenticateToken, updateOrderStatus);
router.delete('/:id', authenticateToken, deleteOrder);

export default router;
