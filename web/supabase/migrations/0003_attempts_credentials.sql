-- Phase 1: attempts + verified credentials.
-- Writes happen ONLY on the server with the secret key. There are no
-- insert/update policies, so a signed-in user cannot forge a score.

create table public.attempts (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  skill_id       text not null,
  competency_id  text not null,
  level          text not null,
  brief_id       text,
  status         text not null default 'in_progress',  -- in_progress | complete
  pass           boolean,
  verified       boolean,      -- pass AND model-graded
  grading        text,         -- model | heuristic | degraded
  points         integer,
  max_points     integer,
  pass_threshold integer,
  assurance_tier text,
  report         jsonb,        -- evidence-linked evaluation
  artifacts      jsonb,        -- what the candidate produced
  evidence_hash  text,
  started_at     timestamptz not null default now(),
  completed_at   timestamptz
);
create index attempts_user_idx on public.attempts (user_id, started_at desc);

create table public.verified_competencies (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null references public.profiles(id) on delete cascade,
  attempt_id     uuid not null references public.attempts(id) on delete cascade,
  skill_id       text not null,
  competency_id  text not null,
  level          text not null,
  provenance     integer not null,
  context_tag    text,
  assurance_tier text,
  verified_at    timestamptz not null default now()
);
create index verified_user_idx on public.verified_competencies (user_id, verified_at desc);

alter table public.attempts enable row level security;
alter table public.verified_competencies enable row level security;

create policy "own attempts readable" on public.attempts
  for select using (auth.uid() = user_id);

create policy "credentials are public" on public.verified_competencies
  for select using (true);
