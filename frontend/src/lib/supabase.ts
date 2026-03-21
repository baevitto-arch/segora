import { createClient } from '@insforge/sdk';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

if (!supabaseUrl || !supabaseAnonKey) {
    console.warn('⚠️  VITE_SUPABASE_URL atau VITE_SUPABASE_ANON_KEY belum diset di .env');
}

export const supabase = createClient({
    baseUrl: supabaseUrl,
    anonKey: supabaseAnonKey
});

export default supabase;
