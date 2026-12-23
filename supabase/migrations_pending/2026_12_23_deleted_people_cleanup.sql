-- Finishes erasing people who were deleted before today: removes their leftover rows (batch places, OPD days, notices, attendance and the like). Certificates stay. Safe to run twice.
--
-- First, to see what is left (read only, changes nothing), run just this part:
--
--   select t.tbl, t.col,
--          (xpath('/row/n/text()', query_to_xml(format(
--            'select count(*) n from public.%I where %I in (select id from public.profiles where deleted_at is not null or block_reason like ''[deleted]%%'')',
--            t.tbl, t.col), false, true, '')))[1]::text::int as rows_left
--     from (select c.relname tbl, a.attname col
--             from pg_constraint k
--             join pg_class c on c.oid = k.conrelid
--             join pg_attribute a on a.attrelid = k.conrelid and a.attnum = k.conkey[1]
--            where k.contype = 'f' and k.connamespace = 'public'::regnamespace
--              and k.confrelid in ('auth.users'::regclass, 'public.profiles'::regclass)
--              and c.relname <> 'profiles') t
--    order by rows_left desc;

do $$
declare
  gone uuid[];
  t record;
  n bigint;
begin
  select coalesce(array_agg(id), '{}') into gone
    from public.profiles
   where deleted_at is not null or block_reason like '[deleted]%';
  if cardinality(gone) = 0 then
    raise notice 'No deleted people. Nothing to do.';
    return;
  end if;

  -- Words of theirs that other people replied to: the words go, the row stays hidden.
  update public.doubts set title = 'Deleted by the writer.', body = '', status = 'hidden' where user_id = any (gone);
  update public.doubt_replies set body = 'Deleted by the writer.', hidden = true where user_id = any (gone);
  update public.wall_posts set content = 'Deleted by the writer.', is_anonymous = true where author_id = any (gone);
  update public.wall_replies set content = 'Deleted by the writer.', is_anonymous = true where author_id = any (gone);
  update public.formulation_wall_posts set narrative = 'Deleted by the writer.' where author_id = any (gone);
  update public.pair_messages set content = 'Deleted by the writer.' where sender_id = any (gone);
  update public.clinic_teams set lead_id = null where lead_id = any (gone);

  -- Emails: waiting ones go, sent ones keep only that an email went out.
  -- (A database without email_sends.user_id skips this: those emails cannot be tied to a person any more.)
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'email_sends' and column_name = 'user_id') then
    execute 'delete from public.email_sends where user_id = any ($1) and status = ''pending''' using gone;
    execute 'update public.email_sends set recipient = ''deleted-'' || user_id || ''@removed.vibhapsychology.com'', name = null, body_text = null, html = null where user_id = any ($1)' using gone;
  end if;

  -- Every row that belongs to them, in tables where nothing of other people hangs from it.
  for t in
    select * from (values
      ('notifications','user_id'),('page_visits','user_id'),('cohort_members','user_id'),('course_enrollments','user_id'),
      ('account_setup_tokens','user_id'),('credential_invites','user_id'),('student_details','user_id'),('progress','user_id'),
      ('learn_progress','user_id'),('tip_dismissals','user_id'),('access_blocks','user_id'),('lesson_grants','user_id'),('module_access','student_id'),
      ('app_devices','user_id'),('app_push_tickets','user_id'),('app_notification_prefs','user_id'),('app_reminder_prefs','user_id'),('app_reminder_log','user_id'),
      ('clinic_attendance','user_id'),('clinic_attendance_removed','user_id'),('clinic_leave_allowances','user_id'),('clinic_leave_allowance_log','user_id'),
      ('clinic_leave_requests','user_id'),('clinic_day_requests','user_id'),('clinic_online_requests','user_id'),('clinic_online_marks','user_id'),
      ('clinic_case_quotas','user_id'),('clinic_case_extras','user_id'),('clinic_case_logs','user_id'),('clinic_case_records','user_id'),
      ('clinic_opd_assignments','user_id'),('clinic_opd_prefs','user_id'),('clinic_opd_students','user_id'),('clinic_opd_student_staff','user_id'),
      ('clinic_opd_pairs','user_id'),('clinic_opd_away','user_id'),('clinic_opd_away_ranges','user_id'),('clinic_opd_round_prefs','user_id'),
      ('clinic_opd_round_invites','user_id'),('clinic_opd_extra_interests','user_id'),('clinic_opd_email_sends','user_id'),('clinic_opd_events','user_id'),
      ('clinic_team_members','user_id'),('certificate_email_queue','user_id'),('master_login_events','user_id')
    ) as v(tbl, col)
  loop
    -- A table or column this database does not have is skipped.
    if exists (
      select 1 from information_schema.columns c join information_schema.tables b using (table_schema, table_name)
      where c.table_schema = 'public' and c.table_name = t.tbl and c.column_name = t.col and b.table_type = 'BASE TABLE'
    ) then
      -- Case papers keep the address of their file: those rows are left for Remove people, where the person shows as "clean-up not finished": press Delete there.
      if t.tbl = 'clinic_case_records' and to_regclass('public.clinic_case_papers') is not null then
        execute 'delete from public.clinic_case_records r where r.user_id = any ($1) and not exists (select 1 from public.clinic_case_papers p where p.case_id = r.id)' using gone;
      else
        execute format('delete from public.%I where %I = any ($1)', t.tbl, t.col) using gone;
      end if;
      get diagnostics n = row_count;
      if n > 0 then raise notice '% rows removed from %', n, t.tbl; end if;
    end if;
  end loop;

  -- Badges go; certificates stay (the database never deletes one).
  delete from public.credentials where user_id = any (gone) and type <> 'certificate';
end $$;
