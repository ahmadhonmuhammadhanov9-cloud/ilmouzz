import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !key) {
  throw new Error('.env.local ichida VITE_SUPABASE_URL va VITE_SUPABASE_ANON_KEY yo‘q');
}

export const supabase = createClient(url, key);
