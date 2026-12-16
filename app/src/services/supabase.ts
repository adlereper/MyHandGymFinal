import 'expo-sqlite/localStorage/install';
import { createClient } from '@supabase/supabase-js';

import { normalizeSupabaseUrl } from '@/domain/supabaseUrl';

// Solo claves PÚBLICAS. Las claves privadas del servidor nunca van en la app.
const url = normalizeSupabaseUrl(process.env.EXPO_PUBLIC_SUPABASE_URL ?? '');
const key = (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();

export const supabaseConfigured = url.length > 0 && key.length > 0;

export const supabase = createClient(url || 'http://localhost:54321', key || 'sin-configurar', {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
