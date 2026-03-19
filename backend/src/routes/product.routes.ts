import express from 'express';
import { getProducts, getFarmerProducts, addProduct, deleteProduct, updateProduct } from '../controllers/product.controller.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

router.get('/', getProducts);
router.get('/farmer', protect, getFarmerProducts);
router.post('/', protect, addProduct);
router.delete('/:id', protect, deleteProduct);
router.put('/:id', protect, updateProduct);

export default router;
