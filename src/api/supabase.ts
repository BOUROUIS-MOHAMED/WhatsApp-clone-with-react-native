import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://ymdkfcwrrkhialbwpcwf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InltZGtmY3dycmtoaWFsYndwY3dmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI1MTIxMDQsImV4cCI6MjA3ODA4ODEwNH0.cgj-aHhp7LJH3i_gkJ_GlfJtGrBSJgyjXaYyapKvUPU';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
