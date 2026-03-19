-- SQL Script to completely clear all data from the database
-- This script truncates all active tables and clears storage records
-- WARNING: This action is destructive and cannot be undone via SQL.

DO $$ 
BEGIN
    -- 1. Clear application data tables (Order matters due to Foreign Keys)
    TRUNCATE TABLE public.orders CASCADE;
    TRUNCATE TABLE public.product_images CASCADE;
    TRUNCATE TABLE public.products CASCADE;
    TRUNCATE TABLE public.profiles CASCADE;

    -- 2. Clear Supabase Storage metadata (Doesn't delete physical files but hides them from Supabase)
    -- This ensures the UI doesn't try to load old ghost images
    DELETE FROM storage.objects WHERE bucket_id = 'product-images';

    -- 3. Optional: Clear Auth Users (Uncomment if you want to reset accounts entirely)
    -- DELETE FROM auth.users;
    
    RAISE NOTICE 'All application data has been successfully cleared.';
END $$;
