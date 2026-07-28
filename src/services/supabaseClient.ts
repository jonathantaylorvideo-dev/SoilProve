import { createBrowserClient } from '@supabase/ssr';
import { Database } from './Database.types';

/**
 * Configured for Vite environment.
 * Variables must be prefixed with VITE_ in your .env file.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://yarbkqemwkeyinaynngy.supabase.co';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("⚠️ Supabase Error: VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is missing from .env. Cloud sync will be disabled.");
}

/**
 * Supabase Client for Cloud Sync
 * Used to upload field media to Storage and persist reports to the DB
 * once connectivity is re-established.
 */
export const supabase = (supabaseUrl && supabaseAnonKey) 
  ? createBrowserClient<Database>(supabaseUrl, supabaseAnonKey)
  : null;