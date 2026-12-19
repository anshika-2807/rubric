-- Phase 0: profiles. One row per signed-up user.
-- Run in Supabase → SQL Editor, or `supabase db push`.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  handle text unique not null check (handle ~ '^[a-z0-9-]{3,30}$'),
  display_name text,
  created_at timestamptz not null default now()
);

-- Row Level Security: the database itself enforces who can do what.
alter table public.profiles enable row level security;

-- Profiles are public (recruiters open share links without logging in).
create policy "profiles are public"
  on public.profiles for select using (true);

-- Only you can edit your own profile.
create policy "owner can update"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Auto-create a profile on sign-up. Handle = email prefix + short id.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, handle, display_name)
  values (
    new.id,
    left(regexp_replace(lower(split_part(new.email, '@', 1)), '[^a-z0-9]', '-', 'g'), 22)
      || '-' || left(new.id::text, 6),
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
