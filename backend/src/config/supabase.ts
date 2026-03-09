import { createClient } from '@supabase/supabase-js';
import { config } from './index';

if (!config.supabase.url || !config.supabase.anonKey) {
    console.warn('⚠️  SUPABASE_URL atau SUPABASE_ANON_KEY belum diset. Upload file tidak akan berfungsi.');
}

export const supabase = createClient(
    config.supabase.url || 'https://placeholder.supabase.co',
    config.supabase.anonKey || 'placeholder-key'
);

export default supabase;
