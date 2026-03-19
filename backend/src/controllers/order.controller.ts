import { Request, Response } from 'express';
import Order from '../models/Order.js';
import Product from '../models/Product.js';
import mongoose from 'mongoose';

export const getConsumerOrders = async (req: any, res: Response) => {
  try {
    const orders = await Order.find({ consumer_id: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getFarmerOrders = async (req: any, res: Response) => {
  try {
    const orders = await Order.find({ farmer_id: req.user.id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const placeOrder = async (req: any, res: Response): Promise<void> => {
  const { product_id, farmer_id, quantity, total_price } = req.body;
  
  // Use session if supported (replica set), otherwise fallback to single operations
  // Note: MongoDB Atlas clusters (which this looks like) always support transactions.
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const product = await Product.findById(product_id).session(session);
    if (!product || product.quantity < quantity) {
      throw new Error('Insufficient quantity');
    }

    product.quantity -= quantity;
    await product.save({ session });

    const order = await Order.create([{
      consumer_id: req.user.id,
      product_id,
      farmer_id,
      quantity,
      total_price,
      status: 'pending'
    }], { session });

    await session.commitTransaction();
    res.status(201).json(order[0]);
  } catch (error: any) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

export const cancelOrder = async (req: any, res: Response): Promise<void> => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const order = await Order.findOne({ _id: req.params.id, consumer_id: req.user.id }).session(session);
    if (!order || order.status !== 'pending') {
      throw new Error('Order cannot be cancelled');
    }

    const product = await Product.findById(order.product_id).session(session);
    if (product) {
      product.quantity += order.quantity;
      await product.save({ session });
    }

    order.status = 'cancelled';
    await order.save({ session });

    await session.commitTransaction();
    res.json(order);
  } catch (error: any) {
    await session.abortTransaction();
    res.status(400).json({ message: error.message });
  } finally {
    session.endSession();
  }
};

export const completeOrder = async (req: any, res: Response) => {
  try {
    const order = await Order.findOneAndUpdate(
      { _id: req.params.id, farmer_id: req.user.id },
      { status: 'completed' },
      { new: true }
    );
     if (order) {
      res.json(order);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};
