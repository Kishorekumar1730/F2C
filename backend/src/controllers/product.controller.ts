import { Request, Response } from 'express';
import Product from '../models/Product.js';
import ProductImage from '../models/ProductImage.js';

export const getProducts = async (req: Request, res: Response) => {
  try {
    const products = await Product.find({ quantity: { $gt: 0 } }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const getFarmerProducts = async (req: any, res: Response) => {
  try {
    const products = await Product.find({ farmer_id: req.user.id }).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const addProduct = async (req: any, res: Response) => {
  const { name, description, price, quantity, unit, image_url } = req.body;
  try {
    const product = await Product.create({
      farmer_id: req.user.id,
      name,
      description,
      price,
      quantity,
      unit,
      image_url,
    });

    if (image_url) {
      await ProductImage.create({
        product_id: product._id,
        farmer_id: req.user.id,
        image_url,
        file_name: `product_${product._id}.jpg`,
        is_primary: true
      });
    }

    res.status(201).json(product);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req: any, res: Response) => {
  try {
    const product = await Product.findOneAndDelete({ _id: req.params.id, farmer_id: req.user.id });
    if (product) {
      res.json({ message: 'Product removed' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
};

export const updateProduct = async (req: any, res: Response) => {
  try {
    const product = await Product.findOneAndUpdate(
      { _id: req.params.id, farmer_id: req.user.id },
      req.body,
      { new: true }
    );
     if (product) {
      res.json(product);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
}
