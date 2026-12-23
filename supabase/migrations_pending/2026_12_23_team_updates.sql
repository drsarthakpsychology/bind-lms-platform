-- OPD teams: each student's yes or no to showing their number to their team, team lead updates and the replies to them. Only adds. Safe to run twice.
--
-- The website and app keep working without it (numbers stay hidden from students and updates say "not switched on yet").
begin;
set local lock_timeout = '5s';

-- One answer per student: show my number to my team? No row means not asked yet (hidden).
create table if not exists public.clinic_phone_sharing (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  share boolean not null,
  answered_at timestamptz not null default now()
);

-- An update a team lead writes to their own team. A removed one stays for the admin.
create table if not exists public.clinic_team_updates (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  team_id uuid references public.clinic_teams (id) on delete set null,
  team_name text not null,
  author_id uuid not null references public.profiles (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  created_at timestamptz not null default now(),
  edited_at timestamptz,
  removed_at timestamptz,
  removed_by uuid references public.profiles (id) on delete set null
);
create index if not exists clinic_team_updates_team on public.clinic_team_updates (team_id, created_at desc);
create index if not exists clinic_team_updates_cohort on public.clinic_team_updates (cohort_id, created_at desc);

-- A reply under an update. member_id says whose private conversation it is (null: the admin wrote to the whole team).
create table if not exists public.clinic_team_replies (
  id uuid primary key default gen_random_uuid(),
  update_id uuid not null references public.clinic_team_updates (id) on delete cascade,
  member_id uuid references public.profiles (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete cascade,
  from_role text not null check (from_role in ('member', 'lead', 'admin')),
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  removed_at timestamptz,
  removed_by uuid references public.profiles (id) on delete set null
);
create index if not exists clinic_team_replies_update on public.clinic_team_replies (update_id, created_at);
create index if not exists clinic_team_replies_author on public.clinic_team_replies (author_id, created_at desc);

-- Server only: the website and app read and write these after checking who is asking.
alter table public.clinic_phone_sharing enable row level security;
alter table public.clinic_team_updates enable row level security;
alter table public.clinic_team_replies enable row level security;
revoke all on public.clinic_phone_sharing from anon, authenticated;
revoke all on public.clinic_team_updates from anon, authenticated;
revoke all on public.clinic_team_replies from anon, authenticated;
commit;
