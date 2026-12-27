-- Reflections for each case, what to bring and the way to the OPD room, asking the travel partner, missing papers by themselves, and one question after a session. All switches start off.
-- Paste 2026_12_26_day_life.sql first. Safe to run more than once. Changes no existing row. The app and the website work before and after it.
begin;
set local lock_timeout = '5s';

-- 1. The switches and numbers of each batch.
alter table public.clinic_opd_settings add column if not exists reflections_on boolean not null default false;
alter table public.clinic_opd_settings add column if not exists reflection_days smallint not null default 2 check (reflection_days between 1 and 14);
-- The day reflections were switched on for the first time: OPD days before it are "old cases" (asked for, never late).
alter table public.clinic_opd_settings add column if not exists reflections_from date;
alter table public.clinic_opd_settings add column if not exists cert_needs_reflections boolean not null default false;
alter table public.clinic_opd_settings add column if not exists papers_auto boolean not null default false;
alter table public.clinic_opd_settings add column if not exists papers_auto_from date;
-- Empty: they follow the batch's last date for papers (doc_grace_days), the card 2 days after it.
alter table public.clinic_opd_settings add column if not exists papers_message_day smallint check (papers_message_day between 1 and 30);
alter table public.clinic_opd_settings add column if not exists papers_card_day smallint check (papers_card_day between 1 and 45);
alter table public.clinic_opd_settings add column if not exists ask_partner boolean not null default false;
alter table public.clinic_opd_settings add column if not exists session_seats smallint not null default 4 check (session_seats between 1 and 12);

-- 2. Reflections: one for each case, three answers.
create table if not exists public.clinic_reflections (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null unique references public.clinic_case_records (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  surprised text not null check (char_length(surprised) between 1 and 600),
  differently text not null check (char_length(differently) between 1 and 600),
  hard text not null check (char_length(hard) between 1 and 600),
  -- Written after its last day (decided once, when it was first written).
  late boolean not null default false,
  -- The student sent it although it looked like a patient's detail.
  false_alarm boolean not null default false,
  client_id text not null check (char_length(client_id) between 8 and 64),
  written_at timestamptz not null,
  changed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists clinic_reflections_user on public.clinic_reflections (user_id);
create index if not exists clinic_reflections_cohort on public.clinic_reflections (cohort_id, written_at desc);

-- 3. OPD info: one list, the steps to the room, the first OPD text (one row for every batch).
create table if not exists public.clinic_opd_info (
  id text primary key default 'main' check (id = 'main'),
  bring text[] not null default '{}' check (cardinality(bring) <= 30),
  first_text text check (char_length(first_text) <= 3000),
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  steps_on boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
-- One OPD with its own list or its own number of seats. Empty: as usual.
create table if not exists public.clinic_opd_day_info (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  date date not null,
  batch text not null check (batch in ('morning', 'evening')),
  bring text[] check (cardinality(bring) <= 30),
  seats smallint check (seats between 1 and 12),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (cohort_id, date, batch)
);
create table if not exists public.clinic_opd_photos (
  id uuid primary key,
  r2_key text not null unique check (r2_key ~ '^opd-steps/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  content_type text not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
-- Who has seen the first OPD text.
create table if not exists public.clinic_opd_first_seen (
  user_id uuid primary key references auth.users (id) on delete cascade,
  seen_at timestamptz not null default now()
);

-- 4. The other one of a travel pair is asked: come alone, or move too.
create table if not exists public.clinic_partner_asks (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  -- Who is asked, and because of whom.
  user_id uuid not null references auth.users (id) on delete cascade,
  partner_id uuid not null references auth.users (id) on delete cascade,
  date date not null,
  batch text not null check (batch in ('morning', 'evening')),
  answer text check (answer in ('alone', 'move')),
  result text check (result in ('stays', 'moved', 'asked')),
  answered_at timestamptz,
  -- The partner comes after all.
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  unique (cohort_id, user_id, partner_id, date)
);
create index if not exists clinic_partner_asks_user on public.clinic_partner_asks (user_id, date);
create index if not exists clinic_partner_asks_partner on public.clinic_partner_asks (partner_id);

-- 5. What he decided about an OPD day without papers.
create table if not exists public.clinic_paper_waits (
  assignment_id uuid primary key references public.clinic_opd_assignments (id) on delete cascade,
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  more_until date,
  settled_at timestamptz,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create index if not exists clinic_paper_waits_cohort on public.clinic_paper_waits (cohort_id);
create index if not exists clinic_paper_waits_user on public.clinic_paper_waits (user_id);

-- 6. One question after a session. An empty question: he was asked and wants none.
create table if not exists public.clinic_session_questions (
  session_id uuid primary key references public.clinic_sessions (id) on delete cascade,
  question text check (char_length(question) between 3 and 300),
  written_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create table if not exists public.clinic_session_answers (
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  answer text check (char_length(answer) between 1 and 600),
  skipped boolean not null default false,
  client_id text not null check (char_length(client_id) between 8 and 64),
  answered_at timestamptz not null default now(),
  primary key (session_id, user_id),
  check (skipped = (answer is null))
);
create index if not exists clinic_session_answers_user on public.clinic_session_answers (user_id);

-- Only the server reads and writes these tables: row level security is on with no policies.
do $$
declare
  t text;
begin
  foreach t in array array['clinic_reflections', 'clinic_opd_info', 'clinic_opd_day_info', 'clinic_opd_photos', 'clinic_opd_first_seen', 'clinic_partner_asks', 'clinic_paper_waits', 'clinic_session_questions', 'clinic_session_answers'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_26_server_day.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_26_server_day.sql');
  end if;
end $$;

commit;
notify pgrst, 'reload schema';
