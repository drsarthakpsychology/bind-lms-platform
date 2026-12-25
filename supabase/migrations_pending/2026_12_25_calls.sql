-- 2026_12_25_calls.sql
-- Lets students book a short call with the admin: the admin's free hours, days off, and the booked calls. Only adds five tables. Safe to run twice.
-- The website and app keep working without it (the page then says "Not switched on yet").
begin;
set local lock_timeout = '5s';

create table if not exists public.call_settings (
  id boolean primary key default true check (id),
  minutes smallint not null default 15 check (minutes in (10, 15, 20, 30)),
  notice_hours smallint not null default 1 check (notice_hours between 0 and 72),
  days_ahead smallint not null default 14 check (days_ahead between 1 and 60),
  paused boolean not null default false,
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);

-- When the admin takes calls, every week. 0 is Sunday.
create table if not exists public.call_hours (
  id uuid primary key default gen_random_uuid(),
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  check (end_time > start_time)
);

create table if not exists public.call_days_off (
  date date primary key,
  created_at timestamptz not null default now()
);

create table if not exists public.call_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  topic text not null check (topic in ('study', 'opd', 'attendance', 'app', 'personal', 'other')),
  reason text not null check (char_length(reason) between 1 and 600),
  phone text not null check (char_length(phone) between 1 and 30),
  -- booked: coming up. over: the time passed and nobody wrote how it went. done, missed: what the admin wrote.
  status text not null default 'booked' check (status in ('booked', 'over', 'done', 'missed', 'cancelled')),
  cancelled_by text check (cancelled_by is null or cancelled_by in ('student', 'admin')),
  cancel_reason text check (cancel_reason is null or char_length(cancel_reason) <= 300),
  client_id text check (client_id is null or char_length(client_id) <= 80),
  reminded_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at),
  -- Two students can never hold the same time, also when both press Book in the same second.
  constraint call_bookings_one_at_a_time exclude using gist (tstzrange(starts_at, ends_at) with &&) where (status = 'booked')
);
create index if not exists call_bookings_when on public.call_bookings (starts_at);
create index if not exists call_bookings_user on public.call_bookings (user_id, starts_at desc);
-- One call at a time for each student, and the same form sent twice is one call.
create unique index if not exists call_bookings_one_open on public.call_bookings (user_id) where status = 'booked';
create unique index if not exists call_bookings_once on public.call_bookings (user_id, client_id) where client_id is not null;

-- The admin's own notes about a call. A table of its own, so it is never sent to a student with the call.
create table if not exists public.call_notes (
  call_id uuid primary key references public.call_bookings (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create index if not exists call_notes_user on public.call_notes (user_id);

insert into public.call_settings (id) values (true) on conflict (id) do nothing;

-- Row rules. The server reads and writes with its own key; nobody signed in may touch these directly.
alter table public.call_settings enable row level security;
alter table public.call_hours enable row level security;
alter table public.call_days_off enable row level security;
alter table public.call_bookings enable row level security;
alter table public.call_notes enable row level security;
revoke all on public.call_settings, public.call_hours, public.call_days_off, public.call_bookings, public.call_notes from anon, authenticated;
grant all on public.call_settings, public.call_hours, public.call_days_off, public.call_bookings, public.call_notes to service_role;
commit;
notify pgrst, 'reload schema';
