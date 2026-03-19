-- Create product-images bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Set up proper RLS policies for the storage bucket
-- 1. Anyone can view product images (since it's a public bucket, we should explicitely allow SELECT)
CREATE POLICY "Public read access for product images"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- 2. Authenticated users (mostly farmers) can upload images
CREATE POLICY "Authenticated users can upload product images"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'product-images'
  );

-- 3. Users can only update their own images
CREATE POLICY "Users can update their own product images"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'product-images' AND owner = auth.uid()
  )
  WITH CHECK (
    bucket_id = 'product-images' AND owner = auth.uid()
  );

-- 4. Users can only delete their own images
CREATE POLICY "Users can delete their own product images"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'product-images' AND owner = auth.uid()
  );


-- Create an optional table to track uploaded images for better management
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  farmer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  file_name text NOT NULL,
  file_size integer,
  content_type text,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS for the new table
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;

-- Product Images policies
CREATE POLICY "Anyone can read product images"
  ON product_images FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Farmers can insert new product images"
  ON product_images FOR INSERT
  TO authenticated
  WITH CHECK (
    farmer_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.user_type = 'farmer'
    )
  );

CREATE POLICY "Farmers can delete their own product images"
  ON product_images FOR DELETE
  TO authenticated
  USING (farmer_id = auth.uid());
