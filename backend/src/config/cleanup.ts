import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import ProductImage from '../models/ProductImage.js';
import connectDB from './db.js';
import dotenv from 'dotenv';

dotenv.config();

const cleanupData = async () => {
    try {
        await connectDB();
        
        console.log('Cleaning up database...');
        
        await Promise.all([
            User.deleteMany({}),
            Product.deleteMany({}),
            Order.deleteMany({}),
            ProductImage.deleteMany({})
        ]);
        
        console.log('Database cleaned successfully! All sample data removed.');
        process.exit(0);
    } catch (error) {
        console.error('Error cleaning database:', error);
        process.exit(1);
    }
};

cleanupData();
