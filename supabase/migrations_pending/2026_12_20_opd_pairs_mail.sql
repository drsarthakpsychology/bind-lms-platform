-- 2026_12_20_opd_pairs_mail.sql
-- OPD: admins can link students who travel together (the planner keeps them on the same OPD days when it can), and the "your OPD days changed" email (a switch per cohort, off until an admin turns it on). Safe to run twice.
--
-- Paste AFTER 2026_12_20_opd_followups.sql, outside class hours.
-- If it stops with "lock timeout", wait a minute and paste it again. Before it is pasted the website
-- and app keep working: nobody is linked (linking answers that it needs this update), and the changed
-- days email stays off (its switch answers that it needs this update).
-- Undo: supabase/migrations_undo/2026_12_20_opd_pairs_mail_UNDO.sql
begin;
set local lock_timeout = '5s';

-- 1. Students who travel together. One row per linked student; students with the same pair_id travel
--    together. A student is in at most one group per cohort. Only the server writes (admins link them);
--    students never read this table, so nobody can pair themselves with friends.
create table if not exists public.clinic_opd_pairs (
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  pair_id uuid not null,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (cohort_id, user_id)
);
create index if not exists clinic_opd_pairs_group on public.clinic_opd_pairs (cohort_id, pair_id);

-- Row level security: admins read; nobody signed in writes (the server does); students see nothing.
alter table public.clinic_opd_pairs enable row level security;
revoke all on public.clinic_opd_pairs from anon;
revoke all on public.clinic_opd_pairs from authenticated;
grant select on public.clinic_opd_pairs to authenticated;
drop policy if exists clinic_opd_pairs_admin_select on public.clinic_opd_pairs;
create policy clinic_opd_pairs_admin_select on public.clinic_opd_pairs for select to authenticated
  using ((select public.is_admin()));

-- 2. The "your OPD days changed" email: the switch (off by default) and when it was switched on
--    (changes from before that moment are never emailed).
do $$
begin
  if to_regclass('public.clinic_opd_email_settings') is not null then
    alter table public.clinic_opd_email_settings add column if not exists change_emails boolean not null default false;
    alter table public.clinic_opd_email_settings add column if not exists change_emails_at timestamptz;
  end if;
end $$;

-- 3. Each OPD day change is emailed at most once: the history row is claimed (emailed_at, email_key)
--    before the email is sent.
do $$
begin
  if to_regclass('public.clinic_opd_events') is not null then
    alter table public.clinic_opd_events add column if not exists emailed_at timestamptz;
    alter table public.clinic_opd_events add column if not exists email_key text check (email_key is null or char_length(email_key) <= 200);
    create index if not exists clinic_opd_events_to_email on public.clinic_opd_events (cohort_id, created_at)
      where emailed_at is null and entity = 'assignment';
  end if;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_opd_pairs_mail.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_opd_pairs_mail.sql');
  end if;
end $$;

commit;
