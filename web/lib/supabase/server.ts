import { connection } from "next/server";
import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_KEY, SUPABASE_URL, supabaseConfigured } from "./env";

// Supabase client for Server Components, Route Handlers and Server Actions.
// Next 16: cookies() is async, so this is async too.
export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(toSet) {
        try {
          toSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
        } catch {
          // Server Components cannot set cookies. proxy.ts refreshes them instead.
        }
      },
    },
  });
}

/** Signed-in user, or null. Never throws, so pages render without Supabase. */
export async function getUser() {
  if (!supabaseConfigured) return null;
  // Who is signed in is per-request by definition. Opting in here keeps
  // supabase-js's clock reads (token expiry) out of Next's prerender passes.
  await connection();
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return data.user;
  } catch {
    return null;
  }
}
