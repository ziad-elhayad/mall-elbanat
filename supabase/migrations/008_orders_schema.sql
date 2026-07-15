-- Migration 008: Add customer and checkout details to orders table
-- This allows storing full checkout information on the order itself, 
-- ensuring guest checkouts are captured fully.

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS phone TEXT,
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS governorate TEXT,
  ADD COLUMN IF NOT EXISTS city TEXT,
  ADD COLUMN IF NOT EXISTS address_line TEXT,
  ADD COLUMN IF NOT EXISTS payment_method TEXT,
  ADD COLUMN IF NOT EXISTS shipping_cost DECIMAL(10,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS subtotal DECIMAL(10,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS discount DECIMAL(10,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS tax DECIMAL(10,2) DEFAULT 0.00,
  ADD COLUMN IF NOT EXISTS coupon_code TEXT;

-- We already fixed the RLS policies and status constraint in the previous fix_orders.sql
