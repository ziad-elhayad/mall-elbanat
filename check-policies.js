import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

dotenv.config({ path: resolve(__dirname, '.env.local') });

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkPolicies() {
  // We can't query pg_policies via anon key usually, but let's try
  const { data, error } = await supabase.from('pg_policies').select('*').eq('tablename', 'orders');
  console.log('Policies Error:', error);
  console.log('Policies Data:', data);
}

checkPolicies();
