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
