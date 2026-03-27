import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
dotenv.config();

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY || '';

const supabase = createClient(supabaseUrl, supabaseKey);

async function check() {
  const { data: teori, error: err1 } = await supabase.from('nilai_teori').select('*').limit(1);
  console.log('nilai_teori:', teori, err1);

  const { data: praktek, error: err2 } = await supabase.from('nilai_praktek').select('*').limit(1);
  console.log('nilai_praktek:', praktek, err2);
}

check();
