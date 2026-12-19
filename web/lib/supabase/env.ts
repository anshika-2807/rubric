// Public Supabase settings. Both are safe in the browser:
// the anon/publishable key only does what Row Level Security allows.
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

/** False until .env.local is filled in. The app still runs, auth is off. */
export const supabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
