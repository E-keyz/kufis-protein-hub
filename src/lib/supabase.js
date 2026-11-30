import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
// Supabase now calls this the "publishable key" (older projects: "anon key"). Either name works.
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;

/** True once .env (or the hosting variables) has both values. */
export const isSupabaseConfigured = Boolean(url && key);

/**
 * Demo mode: on your own computer (npm run dev) before Supabase is connected, the shop and the
 * admin panel run on a pretend database kept in this browser, so you can try everything.
 * It never turns on for the live site.
 */
export const isDemo = !isSupabaseConfigured && import.meta.env.DEV;

export const supabase = createClient(url || "https://placeholder.supabase.co", key || "placeholder-key");

export const IMAGE_BUCKET = "product-images";
