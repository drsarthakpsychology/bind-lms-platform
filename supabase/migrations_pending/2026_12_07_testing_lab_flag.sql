-- =============================================================================
-- Testing Lab switch: gives the Testing Lab its own row in Admin -> What's live.
-- Additive, safe to run twice, no table changes.
-- The new row starts in the same state as the OSCE switch, so nothing changes
-- for students when this runs. Until it runs, the code already treats the
-- missing "testing_lab" row as following "osce" (src/lib/flags.ts).
-- =============================================================================
insert into public.feature_flags (key, status, enabled)
select 'testing_lab',
       coalesce(o.status, 'off'),
       coalesce(o.status, 'off') <> 'off'
from (select 1) as one
left join public.feature_flags o on o.key = 'osce'
where not exists (select 1 from public.feature_flags where key = 'testing_lab');
