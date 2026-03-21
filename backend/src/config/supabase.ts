import { createClient } from '@insforge/sdk';
import { config } from './index';

if (!config.supabase.url || !config.supabase.anonKey) {
    console.warn('⚠️  SUPABASE_URL atau SUPABASE_ANON_KEY belum diset. Upload file tidak akan berfungsi.');
}

export const supabase = createClient({
    baseUrl: config.supabase.url || 'https://placeholder.supabase.co',
    anonKey: config.supabase.anonKey || 'placeholder-key'
});

export default supabase;
