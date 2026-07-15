-- ============================================================
-- Mol El-banat — Migration 006: Add Image URL to Categories
-- Run in: Supabase SQL Editor
-- ============================================================

ALTER TABLE categories ADD COLUMN IF NOT EXISTS image_url TEXT;
