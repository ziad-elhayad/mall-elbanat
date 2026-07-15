-- ============================================================
-- Mol El-banat — Migration 005: Admin Modules Schema Updates
-- Run in: Supabase SQL Editor
-- ============================================================

-- ── 1. Update Profiles Table (Customers Module) ──────────────
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_blocked BOOLEAN DEFAULT FALSE;

-- ── 2. Update Orders Table (Orders Module) ───────────────────
-- We need to drop the old check constraint to add new statuses
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders ADD CONSTRAINT orders_status_check
  CHECK (status IN ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'));

-- Convert existing orders (if any) to the new capitalized format to avoid violations
UPDATE orders SET status = 'Delivered' WHERE status = 'delivered';
UPDATE orders SET status = 'Shipped' WHERE status = 'shipping';
UPDATE orders SET status = 'Processing' WHERE status = 'processing';

-- ── 3. Create Coupons Table ──────────────────────────────────
CREATE TABLE IF NOT EXISTS coupons (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  discount_type TEXT NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value DECIMAL(10,2) NOT NULL,
  expires_at TIMESTAMPTZ,
  max_usage INT,
  current_usage INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── 4. RLS Policies for Coupons ──────────────────────────────
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;

-- Public can read active coupons to validate them at checkout
CREATE POLICY "Public read active coupons" ON coupons
  FOR SELECT USING (is_active = TRUE);

-- Admin full access to coupons
CREATE POLICY "Admin manage coupons" ON coupons
  FOR ALL USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Admin can manage all profiles
CREATE POLICY "Admin read all profiles" ON profiles
  FOR SELECT USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

CREATE POLICY "Admin update profiles" ON profiles
  FOR UPDATE USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- Admin full access to orders
CREATE POLICY "Admin manage orders" ON orders
  FOR ALL USING (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  WITH CHECK (
    (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin'
    OR (auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
