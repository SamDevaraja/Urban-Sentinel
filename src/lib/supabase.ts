import { createClient } from "@supabase/supabase-js";

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const supabaseUrl = rawUrl?.trim() ?? "";
const supabaseAnonKey = rawAnonKey?.trim() ?? "";

export const supabaseProjectUrl = supabaseUrl;
export const supabaseAnonPublicKey = supabaseAnonKey;

export const hasSupabaseEnv = Boolean(supabaseUrl && supabaseAnonKey);
export const supabaseConfigError = hasSupabaseEnv
  ? null
  : "Missing Supabase configuration. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.";

if (import.meta.env.DEV) {
  console.info("[supabase] URL exists:", Boolean(supabaseUrl));
  console.info("[supabase] Anon key exists:", Boolean(supabaseAnonKey));
  console.info("[supabase] URL value:", supabaseUrl || "(missing)");
}

export const supabase = hasSupabaseEnv
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        storageKey: "urban-sentinel-web-auth",
      },
    })
  : null;
