/*
  # F2C (Farmer to Consumer) Database Schema
  
  This migration sets up the core database structure for the F2C platform.
  
  ## New Tables
  
  ### 1. `profiles`
  - `id` (uuid, primary key) - References auth.users
  - `user_type` (text) - Either 'farmer' or 'consumer'
  - `full_name` (text) - User's full name
  - `phone` (text, optional) - Contact phone number
  - `address` (text, optional) - User address
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 2. `products`
  - `id` (uuid, primary key) - Unique product identifier
  - `farmer_id` (uuid) - References profiles table (farmer who added the product)
  - `name` (text) - Product name
  - `description` (text) - Product description
  - `price` (numeric) - Product price
  - `quantity` (integer) - Available quantity
  - `unit` (text) - Unit of measurement (kg, lbs, pieces, etc.)
  - `image_url` (text, optional) - Product image URL
  - `created_at` (timestamptz) - Product creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp
  
  ### 3. `orders`
  - `id` (uuid, primary key) - Unique order identifier
  - `consumer_id` (uuid) - References profiles table (consumer who placed the order)
  - `product_id` (uuid) - References products table
  - `farmer_id` (uuid) - References profiles table (farmer who owns the product)
  - `quantity` (integer) - Ordered quantity
  - `total_price` (numeric) - Total order price
  - `status` (text) - Order status (pending, completed, cancelled)
  - `created_at` (timestamptz) - Order creation timestamp
  
  ## Security
  
  - Enable RLS on all tables
  - Profiles:
    - Users can read their own profile
    - Users can update their own profile
    - Users can insert their own profile (during signup)
    - Anyone can read profiles (to see farmer info)
  - Products:
    - Anyone can read all products
    - Only farmers can insert products
    - Only product owner (farmer) can update/delete their products
  - Orders:
    - Consumers can create orders
    - Users can read their own orders (as consumer or farmer)
    - Farmers can update order status for their products
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  user_type text NOT NULL CHECK (user_type IN ('farmer', 'consumer')),
  full_name text NOT NULL,
  phone text,
  address text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create products table
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  farmer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text NOT NULL,
  price numeric NOT NULL CHECK (price >= 0),
  quantity integer NOT NULL DEFAULT 0 CHECK (quantity >= 0),
  unit text NOT NULL DEFAULT 'kg',
  image_url text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create orders table
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  consumer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  farmer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  quantity integer NOT NULL CHECK (quantity > 0),
  total_price numeric NOT NULL CHECK (total_price >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can read all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Products policies
CREATE POLICY "Anyone can read products"
  ON products FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Farmers can insert products"
  ON products FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'farmer'
    )
  );

CREATE POLICY "Farmers can update own products"
  ON products FOR UPDATE
  TO authenticated
  USING (farmer_id = auth.uid())
  WITH CHECK (farmer_id = auth.uid());

CREATE POLICY "Farmers can delete own products"
  ON products FOR DELETE
  TO authenticated
  USING (farmer_id = auth.uid());

-- Orders policies
CREATE POLICY "Consumers can create orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (
    consumer_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'consumer'
    )
  );

CREATE POLICY "Users can read own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    consumer_id = auth.uid() OR farmer_id = auth.uid()
  );

CREATE POLICY "Farmers can update order status"
  ON orders FOR UPDATE
  TO authenticated
  USING (farmer_id = auth.uid())
  WITH CHECK (farmer_id = auth.uid());

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_products_farmer_id ON products(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_consumer_id ON orders(consumer_id);
CREATE INDEX IF NOT EXISTS idx_orders_farmer_id ON orders(farmer_id);
CREATE INDEX IF NOT EXISTS idx_orders_product_id ON orders(product_id);