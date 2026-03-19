import express from 'express';
import { getConsumerOrders, getFarmerOrders, placeOrder, cancelOrder, completeOrder } from '../controllers/order.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/consumer', protect, getConsumerOrders);
router.get('/farmer', protect, getFarmerOrders);
router.post('/', protect, placeOrder);
router.post('/:id/cancel', protect, cancelOrder);
router.post('/:id/complete', protect, completeOrder);

export default router;
