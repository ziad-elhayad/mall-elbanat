-- Fix 1: Add INSERT policies for orders and order_items
-- Since orders are created via the API or checkout, we allow inserts.
CREATE POLICY "Anyone can insert orders" 
ON orders FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can insert order items" 
ON order_items FOR INSERT 
WITH CHECK (true);

-- Fix 2: Update the status check constraint
-- The previous constraint only allowed ('delivered', 'shipping', 'processing')
-- But the app uses ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled')
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE orders ADD CONSTRAINT orders_status_check 
CHECK (status IN ('Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled', 'delivered', 'shipping', 'processing'));
