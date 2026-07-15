import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';
import crypto from 'crypto';

dotenv.config({ path: resolve(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  const order_number = `TEST-${Date.now()}`;
  const order_id = crypto.randomUUID(); // Generate UUID in Node
  
  // Insert without .select()
  const { error: e1 } = await supabase.from('orders').insert({
    id: order_id,
    order_number,
    status: 'Pending',
    total: 100,
    item_count: 1,
    ordered_at: new Date().toISOString().slice(0, 10),
  });
  
  console.log('Order Insert Error:', e1);
  
  if (!e1) {
    // Insert order items using the generated order_id
    const { error: e2 } = await supabase.from('order_items').insert({
      order_id: order_id,
      quantity: 1,
      price: 100
    });
    console.log('Items Insert Error:', e2);
    console.log('Success! order_id:', order_id);
  }
}

test();
