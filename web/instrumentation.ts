// Runs once when the server process starts, outside any request.
// Warm the long-lived database clients here so their background start-up work
// never happens inside a page render (Next flags that as an unstable read).
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ getStore }, { getAdmin }] = await Promise.all([import("@/lib/engine/store"), import("@/lib/supabase/admin")]);
  getStore();
  getAdmin();
  // Pre-load one Python sandbox so the first "Run tests" doesn't wait ~20 s on a small server.
  const { warmPython } = await import("@/lib/engine/python/sandbox.js");
  warmPython();
}
