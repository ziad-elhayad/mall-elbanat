-- ============================================================
-- Mol El-banat — Migration 004: Create Default Admin User
-- Run in: Supabase SQL Editor (Dashboard → SQL Editor → New query)
-- ============================================================
--
-- Credentials after running this:
--   Email:    admin@molelbanat.com
--   Password: Admin123456!
--
-- ⚠️ This uses Supabase's built-in auth.users table.
--    The password is hashed securely using bcrypt.
-- ============================================================

DO $$
DECLARE
  v_uid UUID;
BEGIN
  -- 1. Check if user already exists
  SELECT id INTO v_uid
  FROM auth.users
  WHERE email = 'admin@molelbanat.com';

  -- 2. If not found, create a fresh one
  IF v_uid IS NULL THEN
    v_uid := gen_random_uuid();

    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token
    ) VALUES (
      '00000000-0000-0000-0000-000000000000',
      v_uid,
      'authenticated',
      'authenticated',
      'admin@molelbanat.com',
      crypt('Admin123456!', gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}',
      '{"role":"admin","full_name":"مدير النظام"}',
      false,
      now(),
      now(),
      '',
      ''
    );

    -- Create a matching identity row (needed for email login)
    INSERT INTO auth.identities (
      id,
      user_id,
      provider_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) VALUES (
      gen_random_uuid(),
      v_uid,
      'admin@molelbanat.com',
      json_build_object('sub', v_uid::text, 'email', 'admin@molelbanat.com'),
      'email',
      now(),
      now(),
      now()
    );

    -- Create the public profile (handle conflict from trigger)
    INSERT INTO public.profiles (id, full_name, email, avatar_initial)
    VALUES (v_uid, 'مدير النظام', 'admin@molelbanat.com', 'م')
    ON CONFLICT (id) DO UPDATE SET
      full_name = EXCLUDED.full_name,
      email = EXCLUDED.email,
      avatar_initial = EXCLUDED.avatar_initial;

    RAISE NOTICE 'Admin user created. Email: admin@molelbanat.com | Password: Admin123456!';

  ELSE
    -- 3. User already exists — just ensure they have admin role
    UPDATE auth.users
    SET raw_user_meta_data = raw_user_meta_data || '{"role":"admin"}'::jsonb,
        encrypted_password = crypt('Admin123456!', gen_salt('bf')),
        email_confirmed_at = COALESCE(email_confirmed_at, now()),
        updated_at = now()
    WHERE id = v_uid;

    RAISE NOTICE 'User already exists. Reset password and granted admin role.';
  END IF;
END $$;
