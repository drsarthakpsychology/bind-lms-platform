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
