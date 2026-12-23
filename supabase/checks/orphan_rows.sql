-- Finds rows left behind by a batch or a person that is gone. READ ONLY: it changes nothing. Run it any time.
-- An empty answer is a clean database. "person deleted, row left" is cleared by
-- supabase/migrations_pending/2026_12_23_deleted_people_cleanup.sql (kept on purpose: a certificate the
-- admin chose to keep, and sent emails without the address or the words).
with batch_refs as (
  select c.relname tbl, a.attname col
    from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and a.attname = 'cohort_id' and a.attnum > 0 and not a.attisdropped and a.atttypid = 'uuid'::regtype
), people_refs as (
  select c.relname tbl, a.attname col
    from pg_attribute a join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
   where n.nspname = 'public' and c.relkind = 'r' and a.attname in ('user_id', 'student_id', 'author_id', 'sender_id') and a.attnum > 0 and not a.attisdropped and a.atttypid = 'uuid'::regtype
), found as (
  select 'batch gone' kind, tbl, col, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I x where x.%I is not null and not exists (select 1 from public.cohorts c where c.id = x.%I)', tbl, col, col), false, true, '')))[1]::text::int n from batch_refs
  union all
  select 'person gone', tbl, col, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I x where x.%I is not null and not exists (select 1 from public.profiles p where p.id = x.%I)', tbl, col, col), false, true, '')))[1]::text::int from people_refs
  union all
  select 'person deleted, row left', tbl, col, (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I x where x.%I in (select id from public.profiles where deleted_at is not null or block_reason like ''[deleted]%%'')', tbl, col), false, true, '')))[1]::text::int from people_refs
  union all
  select 'session for a batch that is gone', 'clinic_sessions', 'cohort_ids', count(*)::int from public.clinic_sessions s where cardinality(s.cohort_ids) = 0 or exists (select 1 from unnest(s.cohort_ids) x where not exists (select 1 from public.cohorts c where c.id = x))
  union all
  select 'timetable row for a batch that is gone', 'clinic_timetable_slots', 'cohort_ids', count(*)::int from public.clinic_timetable_slots s where cardinality(s.cohort_ids) = 0 or exists (select 1 from unnest(s.cohort_ids) x where not exists (select 1 from public.cohorts c where c.id = x))
  union all
  select 'setting for a batch that is gone', 'feature_flags', 'key', count(*)::int from public.feature_flags f where f.key like 'batch:%' and not exists (select 1 from public.cohorts c where 'batch:' || c.id = f.key)
  union all
  select 'sign in without a profile', 'auth.users', 'id', count(*)::int from auth.users u where not exists (select 1 from public.profiles p where p.id = u.id)
  union all
  select 'handed in file without a row', 'storage submissions', 'name', count(*)::int from storage.objects o where o.bucket_id = 'submissions' and not exists (select 1 from public.submission_files f where f.storage_path = o.name) and not exists (select 1 from public.submissions s where s.audio_storage_path = o.name)
)
select * from found where n > 0 order by kind, n desc, tbl;
