-- The signup trigger function must not be callable through the public API.
-- Only the trigger (running as the table owner) should execute it.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
