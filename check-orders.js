import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkOrders() {
  const { data, error } = await supabase.from('orders').select('*');
  console.log('Orders Error:', error);
  console.log('Orders Count:', data?.length);
  if (data && data.length > 0) {
    console.log('Latest Order:', data[data.length - 1]);
  }
}

checkOrders();
