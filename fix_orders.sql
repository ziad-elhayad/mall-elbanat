-- 1. Drop the policies if they exist so we can recreate them cleanly
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Anyone can insert order items" ON order_items;

-- 2. Create the policies allowing inserts for everyone
CREATE POLICY "Anyone can insert orders" 
ON orders FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can insert order items" 
ON order_items FOR INSERT 
WITH CHECK (true);

-- 3. Fix the status check constraint
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders ADD CONSTRAINT orders_status_check 
CHECK (status IN ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'delivered', 'shipping', 'processing'));
