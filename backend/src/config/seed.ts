import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Product from '../models/Product.js';
import connectDB from './db.js';

dotenv.config();

const seedData = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});

    console.log('Creating seed users...');
    
    // Create a Farmer
    const farmerPassword = await bcrypt.hash('farmer123', 10);
    const farmer = await User.create({
      email: 'farmer@f2c.com',
      password: farmerPassword,
      full_name: 'Nithish Farmer',
      user_type: 'farmer',
      phone: '9876543210',
      address: 'Farmer Ave, Tamil Nadu',
    });

    // Create a Consumer
    const consumerPassword = await bcrypt.hash('consumer123', 10);
    await User.create({
      email: 'consumer@f2c.com',
      password: consumerPassword,
      full_name: 'John Consumer',
      user_type: 'consumer',
      phone: '1234567890',
      address: 'City Center, Chennai',
    });

    console.log('Creating seed products...');

    // Create some Products
    const products = await Product.create([
      {
        farmer_id: farmer._id,
        name: 'Organic Tomatoes',
        description: 'Fresh organic tomatoes harvested yesterday.',
        price: 40,
        quantity: 100,
        unit: 'kg',
        image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=800&auto=format&fit=crop',
      },
      {
        farmer_id: farmer._id,
        name: 'Red Onions',
        description: 'High quality sambar onions from local farms.',
        price: 60,
        quantity: 150,
        unit: 'kg',
        image_url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?w=800&auto=format&fit=crop',
      },
      {
        farmer_id: farmer._id,
        name: 'Fresh Spinach',
        description: 'Green and healthy spinach packed with iron.',
        price: 20,
        quantity: 50,
        unit: 'kg',
        image_url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=800&auto=format&fit=crop',
      }
    ]);

    // Seed ProductImages table as well for schema completeness
    const ProductImage = (await import('../models/ProductImage.js')).default;
    await ProductImage.deleteMany({});
    
    for (const p of products) {
        if (p.image_url) {
            await ProductImage.create({
                product_id: p._id,
                farmer_id: farmer._id,
                image_url: p.image_url,
                file_name: `${p.name.toLowerCase().replace(/ /g, '_')}.jpg`,
                is_primary: true
            });
        }
    }

    console.log('Database seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedData();
