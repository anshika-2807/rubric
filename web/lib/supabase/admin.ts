import "server-only";
// Supabase client with the SECRET key: bypasses Row Level Security.
// Server-only, and used only where the server itself is the gatekeeper —
// e.g. a recruiter's share-link token, which has no Supabase login behind it.
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || "";

export function getAdmin() {
  if (!SUPABASE_URL || !KEY) return null;
  return createClient(SUPABASE_URL, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}
