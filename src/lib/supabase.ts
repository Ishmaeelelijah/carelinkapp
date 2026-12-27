import { AppState } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url: string = 'https://atcwsmehqtkcttidfynv.supabase.co';
const key: string = 'sb_publishable_GDHP61vfPdcMpusl045JUA_aaPS-k2G';
export const configured = !!url && !!key;

export const supabase = createClient(url || 'https://not-set.supabase.co', key || 'not-set', {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
});

// Only refresh the sign-in while the app is open
AppState.addEventListener('change', (state) =>
  state === 'active' ? supabase.auth.startAutoRefresh() : supabase.auth.stopAutoRefresh(),
);
