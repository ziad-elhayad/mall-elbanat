import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function test() {
  const order_number = `TEST-${Date.now()}`;
  
  const { data: d1, error: e1 } = await supabase.from('orders').insert({
    order_number,
    status: 'Pending',
    total: 100,
    item_count: 1,
    ordered_at: new Date().toISOString().slice(0, 10),
  }).select();
  
  console.log('Order Insert Result:', d1);
  console.log('Order Insert Error:', e1);
  
  if (d1) {
    // try to insert order items
    const { data: d2, error: e2 } = await supabase.from('order_items').insert({
      order_id: d1[0].id,
      quantity: 1,
      price: 100
    });
    console.log('Items Insert Error:', e2);
  }
}

test();
