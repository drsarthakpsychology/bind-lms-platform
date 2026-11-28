-- 28 Nov 2026: all database steps from the reliability round, in one file.
-- Paste into a NEW EMPTY query in Supabase SQL Editor and press Run. Safe to run more than once.

-- ===== 2026_11_28_email.sql =====
-- 2026_11_28_email.sql: a 'sending' state for waiting emails.
--
-- What it does: lets the website mark an email as "being sent right now"
-- (status 'sending' + claimed_at) before it goes out. Then a send that
-- crashes half-way is picked up again 10 minutes later instead of being
-- lost, and two people pressing "Send waiting emails" at once can never
-- send it twice.
--
-- The website already works without this step (it uses a safe fallback);
-- this makes the "being sent" state visible and the recovery exact.
--
-- Safe to run more than once. Changes no existing rows.

-- email_sends ---------------------------------------------------------------
alter table public.email_sends add column if not exists claimed_at timestamptz;

do $$
declare c record;
begin
  -- Drop whichever CHECK on email_sends.status exists (its name may differ).
  for c in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace ns on ns.oid = rel.relnamespace
    where ns.nspname = 'public' and rel.relname = 'email_sends' and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%status%'
  loop
    execute format('alter table public.email_sends drop constraint %I', c.conname);
  end loop;
  alter table public.email_sends add constraint email_sends_status_check
    check (status in ('pending', 'sending', 'sent', 'delivered', 'bounced', 'complained', 'failed')) not valid;
end $$;

create index if not exists email_sends_sending_idx on public.email_sends (claimed_at) where status = 'sending';
-- The "same email to the same person in the last 24 hours" check.
create index if not exists email_sends_template_recipient_idx on public.email_sends (template_id, recipient, created_at desc);
-- Bounce / spam-complaint lookups before sending.
create index if not exists email_sends_bounced_idx on public.email_sends (recipient) where bounced_at is not null or complained_at is not null;

-- certificate_email_queue ---------------------------------------------------
alter table public.certificate_email_queue add column if not exists claimed_at timestamptz;

do $$
declare c record;
begin
  for c in
    select con.conname
    from pg_constraint con
    join pg_class rel on rel.oid = con.conrelid
    join pg_namespace ns on ns.oid = rel.relnamespace
    where ns.nspname = 'public' and rel.relname = 'certificate_email_queue' and con.contype = 'c'
      and pg_get_constraintdef(con.oid) ilike '%status%'
  loop
    execute format('alter table public.certificate_email_queue drop constraint %I', c.conname);
  end loop;
  alter table public.certificate_email_queue add constraint certificate_email_queue_status_check
    check (status in ('queued', 'sending', 'sent', 'failed', 'cancelled')) not valid;
end $$;

create index if not exists certificate_email_queue_sending_idx on public.certificate_email_queue (claimed_at) where status = 'sending';


-- ===== 2026_11_28_integrity.sql =====
-- =============================================================================
-- 2026_11_28_integrity.sql
--
-- Stops a phone retry from saving the same practice attempt or learning
-- event twice.
--
-- When a phone sends a finished practice attempt and the answer is lost on a
-- weak connection, the phone sends it again. Each send now carries a name
-- (client_id) that stays the same on every try. These unique indexes let the
-- database keep only the first copy; the website treats the second as
-- "already saved".
--
-- The code works without this file (it stores attempts as before, without
-- the name). Pasting it only turns the protection on.
--
-- Additive and idempotent: safe to run any time, any number of times. It
-- drops nothing and changes no existing rule or policy. Existing rows keep
-- client_id empty (null), and empty values never clash with each other.
-- =============================================================================

alter table if exists public.quiz_attempts add column if not exists client_id text;
alter table if exists public.osce_attempts add column if not exists client_id text;
alter table if exists public.mse_attempts add column if not exists client_id text;
alter table if exists public.formulation_attempts add column if not exists client_id text;
alter table if exists public.learn_events add column if not exists client_id text;

-- One row per student per name. Plain (not partial) unique indexes, so the
-- website's "on conflict (user_id, client_id) do nothing" can use them.
create unique index if not exists quiz_attempts_client_id_uniq on public.quiz_attempts (user_id, client_id);
create unique index if not exists osce_attempts_client_id_uniq on public.osce_attempts (user_id, client_id);
create unique index if not exists mse_attempts_client_id_uniq on public.mse_attempts (user_id, client_id);
create unique index if not exists formulation_attempts_client_id_uniq on public.formulation_attempts (user_id, client_id);
create unique index if not exists learn_events_client_id_uniq on public.learn_events (user_id, client_id);

-- Ask the API to see the new columns at once.
notify pgrst, 'reload schema';


-- ===== 2026_11_28_perf.sql =====
-- Adds five indexes so busy pages (bell count, league points, sent messages, form emails, sort game) read faster.
-- Speed-ups for reads the website makes on busy pages. Indexes only: no data
-- changes, safe to run more than once, and the website works the same before
-- and after it runs (just faster after).
--
-- How to run: Supabase, SQL Editor, paste this whole file, Run.
--
-- Note: these are plain `create index` (not `concurrently`), because the SQL
-- Editor runs the file as one transaction and `concurrently` is not allowed
-- inside one. The tables are small today, so each index takes well under a
-- second; while one builds, writes to that table wait briefly.

-- League points read the whole platform's answers for a week by date
-- (src/lib/leagues/data.ts). Only a (user_id, created_at) index existed.
create index if not exists learn_events_created_idx
  on public.learn_events (created_at)
  where item is not null and ok is not null;

-- The bell count on every signed-in page: unread notifications for one person
-- (src/lib/shell/layout-data.ts).
create index if not exists notifications_user_unread_idx
  on public.notifications (user_id)
  where read_at is null;

-- Admin "sent messages" list: notifications that belong to a send, newest
-- first (src/lib/notify/send.ts).
create index if not exists notifications_batched_created_idx
  on public.notifications (created_at desc)
  where batch_id is not null;

-- Form responses "emailed" marks: email sends for one form
-- (src/lib/forms/emailed.ts).
-- (Only if the template_id column is there; its creating file is not in this folder.)
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'email_sends' and column_name = 'template_id') then
    create index if not exists email_sends_template_idx on public.email_sends (template_id) where template_id is not null;
  end if;
end $$;

-- Sort game cohort stats: one day's boards (src/app/(dashboard)/games/sort/actions.ts).
create index if not exists sort_results_day_board_idx
  on public.sort_results (day, mode, board_id, tier);


-- ===== 2026_11_28_access.sql =====
-- 2026-11-28 access: students cannot write their own study-time rows.
--
-- Page time (page_visits) is written ONLY by the server (/api/visit, with the
-- service role), which checks and trims every slice. Before this step a
-- signed-in student (and even a signed-out visitor) could insert rows straight
-- into the table and add hours that never happened.
--
-- Safe to run more than once. Reading is unchanged (admins' reports and the
-- student's own resume link read with the service role). The website keeps
-- working before and after this runs.

drop policy if exists page_visits_insert_own on public.page_visits;

revoke insert, update, delete on table public.page_visits from anon, authenticated;


-- ===== 2026_11_28_auth.sql =====
-- 2026_11_28_auth.sql
-- Paused or ended students can no longer read lessons, materials and modules or save answers straight from the database.
-- A paused student (or one whose access has ended) keeps a Supabase sign-in,
-- on purpose: unpausing restores access with no new password. The website and
-- the app already refuse them, but the database itself still let that sign-in
-- read published lessons, materials and modules and write its own answer
-- history directly. This closes that.
--
-- Additive only, safe to run twice. Uses public.is_active_member() from
-- 2026_11_22_status.sql (already live): staff always pass, alumni always pass,
-- lectures-only students pass (scope is not checked here), only paused or
-- ended students fail. RESTRICTIVE rules only take rights away; existing rules
-- are not changed. The website's server key is not affected. Visitors who are
-- not signed in are not affected (these rules are for signed-in users only).
--
-- Left alone on purpose:
--   learn_progress, learn_events, progress, quest_progress,
--   cohort_goal_progress: students have no write rules there today (the server
--   writes them), so there is nothing to close.
--   module_items, lesson_transcripts: their read rules look up modules and
--   lessons, so they follow the new rules below on their own.
--
-- Test after running: as the test student, open a lecture and answer a
-- question (works). Pause the test student, then try again (refused). Unpause.

-- Stop if the helper from 2026_11_22_status.sql is missing (run that one first).
do $$
begin
  if to_regprocedure('public.is_active_member()') is null then
    raise exception 'Run 2026_11_22_status.sql first: public.is_active_member() is missing.';
  end if;
end $$;

-- Reading lessons, materials and modules: active members only.
do $$
declare
  t text;
begin
  foreach t in array array['lessons', 'materials', 'modules']
  loop
    if to_regclass('public.' || t) is null then continue; end if;
    execute format('drop policy if exists %I on public.%I', t || '_active_sel', t);
    execute format('create policy %I on public.%I as restrictive for select to authenticated using ((select public.is_active_member()))', t || '_active_sel', t);
  end loop;
end $$;

-- Writing answer history: active members only.
do $$
begin
  if to_regclass('public.answer_history') is null then return; end if;
  drop policy if exists answer_history_active_ins on public.answer_history;
  drop policy if exists answer_history_active_upd on public.answer_history;
  create policy answer_history_active_ins on public.answer_history as restrictive for insert to authenticated with check ((select public.is_active_member()));
  create policy answer_history_active_upd on public.answer_history as restrictive for update to authenticated using ((select public.is_active_member())) with check ((select public.is_active_member()));
end $$;


-- ===== 2026_11_28_psychopharm_fixes.sql =====
-- Medicine library corrections (dose bands). Safe to run more than once.
-- Pages show a published document if one exists, so after running this
-- the text blocks (plain-language lines, clozapine and lithium wording, drug
-- notes) still need to be reloaded: run `npm run psych:seed-docs` (and the
-- other psych seed commands), or edit and republish them in the editor.

update psych_dose_bands b set range_low = 0.8, range_high = 1.2,
  why_this_dose = 'For an acute high the usual target is 0.8 to 1.2 mEq/L. Higher levels raise the risk of toxicity.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'lithium%' and b.band_order = 1 and b.range_high = 1.5;

update psych_dose_bands b set range_low = 5, range_high = 10, band_label = 'Adult dose (women start at 5 mg)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'zolpidem%' and b.band_order = 1 and b.range_low = 10;

update psych_dose_bands b set range_low = 50, range_high = 50, band_label = 'Starting dose (slow-release form starts at 100 mg)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'fluvoxamine%' and b.band_order = 1 and b.range_low = 100;

update psych_dose_bands b set range_low = 300, range_high = 450,
  why_this_dose = 'Raised by 25 to 50 mg a day toward 300 to 450 mg a day by the end of 2 weeks; the dose is guided by blood levels.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'clozapine%' and b.band_order = 2 and b.range_low = 150;

update psych_dose_bands b set why_this_dose = 'Up to 900 mg a day in divided doses.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'clozapine%' and b.band_order = 3;

update psych_dose_bands b set range_low = 150, range_high = 400
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'bupropion%' and b.band_order = 2 and b.range_high = 450;

update psych_dose_bands b set range_low = 1, range_high = 6
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'benztropine%' and b.band_order = 2 and b.range_high = 8;

update psych_dose_bands b set why_this_dose = 'Older US dosing. Because of heart-rhythm (QT) risk, many countries now cap adults at 100 mg a day and older adults at 50 mg a day.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'hydroxyzine%' and b.band_order = 1;

update psych_dose_bands b set why_this_dose = 'Above the licensed maximum of 20 mg. Specialist use only, with ECG monitoring because escitalopram can prolong the QT interval.'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'escitalopram%' and b.band_order = 3;

update psych_dose_bands b set primary_purpose = 'Moderate kidney impairment (not used if kidney function is severely reduced)'
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'acamprosate%' and b.band_order = 2;

-- Diazepam: remove the duplicate "up to 15 mg" band (band 2), then close the gap.
delete from psych_dose_bands b using psych_drugs d
where d.id = b.drug_id and d.generic_name ilike 'diazepam%' and b.band_order = 2 and b.range_low = 15 and b.range_high = 15;
update psych_dose_bands b set band_order = 2
from psych_drugs d where d.id = b.drug_id and d.generic_name ilike 'diazepam%' and b.band_order = 3
  and not exists (select 1 from psych_dose_bands x where x.drug_id = b.drug_id and x.band_order = 2);

