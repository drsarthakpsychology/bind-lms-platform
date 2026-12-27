-- Makes the slowest questions about "who used the app" faster (admin Home, Activity, Students). Changes no data and no answer.
-- Safe to run more than once. Paste it outside class hours; it takes a few seconds.
--
-- Measured on 27 December 2026: one such question read 24,000 rows in 12,800 separate places (about 250 ms, and four of them for one page).
-- The new index holds everything they read. The two old ones on the same time column say the same twice and are no longer needed.
begin;
set local lock_timeout = '5s';

create index if not exists page_visits_entered_cover on public.page_visits (entered_at) include (user_id, duration_seconds, left_at);
drop index if exists public.page_visits_entered_idx;
drop index if exists public.page_visits_entered_at_idx;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_speed.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_speed.sql');
  end if;
end $$;

commit;

-- So the new index is used at once. Outside the block above: it can not run inside one.
analyze public.page_visits;
