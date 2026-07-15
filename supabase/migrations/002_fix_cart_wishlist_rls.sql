-- Fix RLS policies so INSERT/UPDATE include WITH CHECK for cart & wishlist

DROP POLICY IF EXISTS "Users manage own wishlist" ON wishlist_items;
DROP POLICY IF EXISTS "Users manage own cart" ON cart_items;

CREATE POLICY "Users manage own wishlist"
  ON wishlist_items
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own cart"
  ON cart_items
  FOR ALL
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Allow users to read their own profile (needed after anonymous sign-in)
DROP POLICY IF EXISTS "Users read own profile" ON profiles;
CREATE POLICY "Users read own profile"
  ON profiles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = id);
