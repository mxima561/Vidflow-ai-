import { createClient } from '@supabase/supabase-js';

// Derived from the project ref in the provided JWT: rgpkxeaswjuncdupacfc
const supabaseUrl = 'https://rgpkxeaswjuncdupacfc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJncGt4ZWFzd2p1bmNkdXBhY2ZjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjY4NTM1NzMsImV4cCI6MjA4MjQyOTU3M30.5Lhe6Dz92pQ-1nF4vqCH1B_Tl0HsbH8zc5a8dRmj6k4';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
