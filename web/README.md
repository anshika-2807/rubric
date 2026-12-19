# rubrik. web (V2)

Next.js 16 + Supabase. Phase 0 of `docs/system-design-v2.md`.
The V1 engine in `../engine` stays frozen as the reference.

## Run it

```bash
npm install
cp .env.example .env.local   # optional: add Supabase keys for auth
npm run dev                  # http://localhost:3000
```

Without Supabase keys the app still runs; sign-in shows "auth not configured".

## Map

| Path | What |
|---|---|
| `app/globals.css` | Design tokens (CSS variables) + `rb-` components |
| `app/layout.tsx` | Fonts, nav, footer — wraps every page |
| `app/page.tsx` | Landing |
| `app/skills/` | Skill catalogue |
| `app/login/` | Magic link + Google sign-in |
| `app/auth/callback/` | Swaps the email code for a session |
| `app/profile/[handle]/` | Public profile (stub) |
| `lib/skills.ts` | Browser-safe skill list. No hidden material. |
| `lib/supabase/` | Browser, server and proxy clients |
| `proxy.ts` | Refreshes the session on each request (Next 16's `middleware`) |
| `supabase/migrations/` | SQL: profiles table + RLS |
