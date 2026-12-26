-- Phase 2: richer profiles + share links.

-- ── Profiles: what a recruiter reads first ─────────────────────────────────
alter table public.profiles
  add column headline text check (char_length(headline) <= 80),
  add column bio      text check (char_length(bio) <= 400);

-- Column-level grants: RLS decides WHICH rows you may update (your own);
-- grants decide WHICH columns. A user can never rewrite id or created_at.
revoke update on public.profiles from anon, authenticated;
grant update (handle, display_name, headline, bio) on public.profiles to authenticated;

-- ── Share links: the student chooses what a recruiter sees ─────────────────
create table public.share_links (
  id               uuid primary key default gen_random_uuid(),
  user_id          uuid not null references public.profiles(id) on delete cascade,
  -- Unguessable, URL-safe. The token IS the permission: anyone holding it can view.
  token            text unique not null default
                     translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_'),
  label            text not null default 'Share link' check (char_length(label) <= 60),
  include_evidence boolean not null default false,   -- opt-in: quotes, artifacts, transcript
  expires_at       timestamptz,                       -- null = never
  revoked          boolean not null default false,
  view_count       integer not null default 0,
  last_viewed_at   timestamptz,
  created_at       timestamptz not null default now()
);
create index share_links_user_idx on public.share_links (user_id, created_at desc);

alter table public.share_links enable row level security;

-- Owners manage their own links. Recruiters never query this table directly:
-- the server looks a token up with the secret key and shows only what it allows.
create policy "owner reads own links"   on public.share_links for select using (auth.uid() = user_id);
create policy "owner creates own links" on public.share_links for insert with check (auth.uid() = user_id);
create policy "owner updates own links" on public.share_links for update using (auth.uid() = user_id);
create policy "owner deletes own links" on public.share_links for delete using (auth.uid() = user_id);

-- Owners may edit settings, but not the counters or the token.
revoke insert, update on public.share_links from anon, authenticated;
grant insert (user_id, label, include_evidence, expires_at) on public.share_links to authenticated;
grant update (label, include_evidence, expires_at, revoked) on public.share_links to authenticated;
