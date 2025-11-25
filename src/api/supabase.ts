import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'your code';
const SUPABASE_ANON_KEY = 'your code'
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
