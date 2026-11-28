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
