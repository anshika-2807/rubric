import "server-only";
// Supabase client with the SECRET key: bypasses Row Level Security.
// Server-only, and used only where the server itself is the gatekeeper —
// e.g. a recruiter's share-link token, which has no Supabase login behind it.
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

// One client per process. supabase-js starts background auth work when a client
// is constructed; doing that once at startup (see instrumentation.ts) keeps it
// out of page renders.
let admin: SupabaseClient | null = null;
export function getAdmin() {
  if (!SUPABASE_URL || !KEY) return null;
  return (admin ??= createClient(SUPABASE_URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } }));
}
