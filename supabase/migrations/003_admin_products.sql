-- ============================================================
-- Mol El-banat — Migration 003: Admin-ready Products Schema
-- Run in: Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================

-- ── 1. Extend products table with new columns ──────────────────
ALTER TABLE products
  -- Real product fields
  ADD COLUMN IF NOT EXISTS name         TEXT,
  ADD COLUMN IF NOT EXISTS description  TEXT,
  ADD COLUMN IF NOT EXISTS brand        TEXT,
  ADD COLUMN IF NOT EXISTS stock_qty    INT  NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS discount_price DECIMAL(10,2),
  ADD COLUMN IF NOT EXISTS images       TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS is_featured  BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS status       TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'draft', 'out_of_stock'));

-- ── 2. Make store_id optional (products no longer require a store) ──
ALTER TABLE products
  ALTER COLUMN store_id DROP NOT NULL;

-- ── 3. Drop the old RLS SELECT policy and replace it ──────────
--   Old: all products readable by everyone
--   New: only active products are readable by the public;
--        admin can read everything

DROP POLICY IF EXISTS "Public read products" ON products;

-- Admins can read ALL products (any status)
CREATE POLICY "Admin read all products" ON products
  FOR SELECT
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Everyone can read ACTIVE products
CREATE POLICY "Public read active products" ON products
  FOR SELECT
  USING (status = 'active');

-- ── 4. Admin write policies ─────────────────────────────────────
DROP POLICY IF EXISTS "Admin insert products" ON products;
DROP POLICY IF EXISTS "Admin update products" ON products;
DROP POLICY IF EXISTS "Admin delete products" ON products;

CREATE POLICY "Admin insert products" ON products
  FOR INSERT
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Admin update products" ON products
  FOR UPDATE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Admin delete products" ON products
  FOR DELETE
  USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- ── 5. Delete all old hardcoded seed products ───────────────────
DELETE FROM wishlist_items;
DELETE FROM cart_items;
DELETE FROM order_items;
DELETE FROM products;

-- ── 6. Storage bucket for product images ───────────────────────
-- NOTE: Supabase storage buckets must be created via the Dashboard
-- or the Management API. Run the SQL below IF your Supabase version
-- supports the storage schema (most hosted instances do):

INSERT INTO storage.buckets (id, name, public)
  VALUES ('product-images', 'product-images', true)
  ON CONFLICT (id) DO NOTHING;

-- Allow admins to upload
DROP POLICY IF EXISTS "Admin upload product images" ON storage.objects;
CREATE POLICY "Admin upload product images" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Allow admins to update/delete their uploads
DROP POLICY IF EXISTS "Admin manage product images" ON storage.objects;
CREATE POLICY "Admin manage product images" ON storage.objects
  FOR ALL
  USING (
    bucket_id = 'product-images'
    AND (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
  );

-- Public read for product images (bucket is public anyway, but belt-and-suspenders)
DROP POLICY IF EXISTS "Public read product images" ON storage.objects;
CREATE POLICY "Public read product images" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'product-images');


-- ── 7. Helper: set a user as admin ─────────────────────────────
-- Run this separately with your own email after applying this migration:
--
-- UPDATE auth.users
-- SET raw_user_meta_data = raw_user_meta_data || '{"role":"admin"}'::jsonb
-- WHERE email = 'your-email@example.com';
