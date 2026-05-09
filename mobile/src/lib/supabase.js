import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const extra = Constants.expoConfig?.extra ?? {};

const url  = extra.SUPABASE_URL || process.env.SUPABASE_URL;
const anon = extra.SUPABASE_PUBLISHABLE_KEY
          || extra.SUPABASE_ANON_KEY
          || process.env.SUPABASE_PUBLISHABLE_KEY
          || process.env.SUPABASE_ANON_KEY;

if (!url || !anon) {
  console.warn('[supabase] Variables de entorno faltantes', { hasUrl: !!url, hasAnon: !!anon });
}

export const supabase = createClient(url, anon, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
  realtime: { params: { eventsPerSecond: 10 } },
});

export const APP_NAME = extra.APP_NAME || 'EvaluacionChat';
