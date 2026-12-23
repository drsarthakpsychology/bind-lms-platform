-- Travel details: who a student comes with, when they go back, how many guests, and "I am held up", one row per student per day.
begin;

create table if not exists public.clinic_travel (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  filled boolean not null default false,
  partner_text text check (char_length(partner_text) <= 200),
  return_on date,
  return_time time,
  guests smallint not null default 0 check (guests between 0 and 10),
  note text check (char_length(note) <= 300),
  held_reason text check (char_length(held_reason) <= 60),
  held_time time,
  held_note text check (char_length(held_note) <= 300),
  held_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (cohort_id, user_id, day)
);
create index if not exists clinic_travel_day on public.clinic_travel (cohort_id, day);
create index if not exists clinic_travel_user on public.clinic_travel (user_id);

-- Only the server reads and writes this table: row level security is on with no policies.
alter table public.clinic_travel enable row level security;
revoke all on public.clinic_travel from anon;
revoke all on public.clinic_travel from authenticated;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_23_travel_details.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_23_travel_details.sql');
  end if;
end $$;

commit;
