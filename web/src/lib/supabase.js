import { createClient } from '@supabase/supabase-js';

const url  = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
          || import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anon) {
  // Log estructurado para debugging
  console.warn('[supabase] Variables de entorno faltantes', { hasUrl: !!url, hasAnon: !!anon });
}

export const supabase = createClient(url, anon, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storage: typeof window !== 'undefined' ? window.localStorage : undefined,
  },
  realtime: {
    params: { eventsPerSecond: 10 },
  },
});

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'EvaluacionChat';
