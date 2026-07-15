-- Drop existing policies to avoid "already exists" errors
DROP POLICY IF EXISTS "Admins can view all orders" ON orders;
DROP POLICY IF EXISTS "Admins can update all orders" ON orders;
DROP POLICY IF EXISTS "Admins can delete all orders" ON orders;

DROP POLICY IF EXISTS "Admins can view all order items" ON order_items;
DROP POLICY IF EXISTS "Admins can update all order items" ON order_items;
DROP POLICY IF EXISTS "Admins can delete all order items" ON order_items;

-- 1. Create a helper function if it doesn't exist already
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (auth.jwt() -> 'user_metadata' ->> 'role') = 'admin';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Add policies for the Admin on the orders table
CREATE POLICY "Admins can view all orders" 
ON orders FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can update all orders" 
ON orders FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete all orders" 
ON orders FOR DELETE 
USING (public.is_admin());

-- 3. Add policies for the Admin on the order_items table
CREATE POLICY "Admins can view all order items" 
ON order_items FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can update all order items" 
ON order_items FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete all order items" 
ON order_items FOR DELETE 
USING (public.is_admin());
