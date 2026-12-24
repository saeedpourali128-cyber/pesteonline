import { createClient } from "@supabase/supabase-js";

const supabaseUrl = (import.meta.env.VITE_PUBLIC_SUPABASE_URL as string | undefined) || "https://dgaknvzguxrdfgtrrtis.supabase.co";
const supabaseAnonKey = (import.meta.env.VITE_PUBLIC_SUPABASE_ANON_KEY as string | undefined) || "sb_publishable_ktpMYTtHaw-K_0-1lFMRsw_56lrLDNk";

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
  },
});