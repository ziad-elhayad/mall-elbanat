-- Migration 011: Ensure avatars storage bucket exists
-- Run in: Supabase SQL Editor

-- ── 1. Ensure avatars bucket exists (public) ─────────
INSERT INTO storage.buckets (id, name, public)
  VALUES ('avatars', 'avatars', true)
  ON CONFLICT (id) DO UPDATE SET public = true;

-- ── 2. Storage policies for avatars ──────────────────

-- Public can read all avatars
DROP POLICY IF EXISTS "Public read avatars" ON storage.objects;
CREATE POLICY "Public read avatars" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'avatars');

-- Authenticated users can upload avatars to their own folder
DROP POLICY IF EXISTS "Users upload their own avatars" ON storage.objects;
CREATE POLICY "Users upload their own avatars" ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can update/delete their own avatars
DROP POLICY IF EXISTS "Users manage their own avatars" ON storage.objects;
CREATE POLICY "Users manage their own avatars" ON storage.objects
  FOR ALL
  USING (
    bucket_id = 'avatars'
    AND auth.role() = 'authenticated'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
