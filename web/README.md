# rubrik. web (V2)

Next.js 16 + Supabase, deployed on Render. Phases 0–1 of `docs/system-design-v2.md`.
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
| `supabase/migrations/` | SQL: profiles, attempts, credentials + RLS |
| `lib/engine/` | **Server-only** assessment engine, ported from `../engine` |
| `lib/engine/store.ts` | Saves results: Supabase (secret key) or local file |
| `lib/engine/api.ts` | Shared API plumbing: auth, session ownership, recording results |
| `app/api/consultancy/*` | Start / message / end a discovery call |
| `app/api/composition/*` | Start / submit round 1 / end the poster task |
| `app/assess/*` | The two live assessment screens |
| `app/skills/[id]/` | Skill overview before you start |
| `app/result/[id]/` | Evidence-linked result page |

## Trust rules the code enforces

- Scoring runs on the server only. Browser code gets no anchors, cues or brief changes (`server-only` imports fail the build if it tries).
- Results are written only with `SUPABASE_SECRET_KEY`. No RLS policy lets a user insert or update a score.
- Only a model-graded pass becomes a credential. Demo-mode results are labelled and never recorded.
