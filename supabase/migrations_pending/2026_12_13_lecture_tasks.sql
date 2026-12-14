-- Lecture tasks: link hand-ins, quizzes, task settings, do it again and rejected, marks, and task and handout visibility for cohort students.
--
-- Safe to run twice. Paste in the Supabase SQL editor. The website and the app
-- already work before this runs (they read and write tasks with the server key
-- after their own checks); this file adds the new columns and makes the
-- database's own rules match the server's.
--
-- Run first (already live on 13 Dec): 2026_11_cohorts.sql (cohort tables),
-- profiles_access_scope.sql (profiles.scope), 2026_11_rbac.sql (is_admin,
-- is_super_admin), 2026_11_14_security.sql (the protect_submission_grading
-- trigger this file updates). Any order after those; this file does not
-- need the enrolment backfill.
--
-- What it does, in order:
--   1. New task settings on assignments (must do, objectives, prompts,
--      guidelines, word limits, rubric, max marks, resubmission rule).
--   2. A table for quiz questions and their answer key, readable by the
--      server only (students never read the key from the database).
--   3. New hand-in columns (post link, redo count, change count, reviewer,
--      quiz answers) and two new statuses: redo and rejected.
--   4. Two access functions, can_open_lesson and can_open_course, with the
--      same rules as the server code (src/lib/course/content-rules.ts).
--   5. Read rules: tasks and handouts follow lecture access (cohorts, single
--      lecture grants, enrolment, lectures-only accounts), not only enrolment.
--   6. Hand-in rules: a student may hand in only to a published task of a
--      lecture they may watch, and change it only while it waits for review
--      or after "Do it again".
--   7. The hand-in guard trigger: students cannot write marks, feedback,
--      review fields or counts; the database sets the send time and late
--      mark, and refuses a send after the due time when late is not allowed.
--   8. One hand-in per student per task, and one task per lecture, as unique
--      indexes (created only when no duplicates exist; otherwise a notice).

begin;

-- -----------------------------------------------------------------------------
-- 1. Task settings
-- -----------------------------------------------------------------------------
alter table public.assignments
  add column if not exists is_required boolean not null default true,
  add column if not exists objectives text,
  add column if not exists prompts jsonb,
  add column if not exists guidelines text,
  add column if not exists min_words integer,
  add column if not exists max_words integer,
  add column if not exists rubric text,
  add column if not exists max_marks integer,
  add column if not exists resubmit text not null default 'until_accepted';

do $$
begin
  if not exists (select 1 from pg_constraint where conrelid = 'public.assignments'::regclass and conname = 'assignments_resubmit_check') then
    alter table public.assignments add constraint assignments_resubmit_check check (resubmit in ('until_accepted', 'once', 'never'));
  end if;
  if not exists (select 1 from pg_constraint where conrelid = 'public.assignments'::regclass and conname = 'assignments_task_numbers_check') then
    alter table public.assignments add constraint assignments_task_numbers_check check (
      (min_words is null or min_words > 0)
      and (max_words is null or max_words > 0)
      and (min_words is null or max_words is null or min_words <= max_words)
      and (max_marks is null or (max_marks > 0 and max_marks <= 1000))
    );
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 2. Quiz questions and their key: server only (row level security on, no
--    policies, no grants to signed-in users). The server strips the key
--    before sending questions to a student (src/lib/course/quiz.ts).
-- -----------------------------------------------------------------------------
create table if not exists public.assignment_quizzes (
  assignment_id uuid primary key references public.assignments (id) on delete cascade,
  questions jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references public.profiles (id) on delete set null
);
alter table public.assignment_quizzes enable row level security;
revoke all on table public.assignment_quizzes from anon, authenticated;

-- -----------------------------------------------------------------------------
-- 3. Hand-in columns and statuses
-- -----------------------------------------------------------------------------
alter table public.submissions
  add column if not exists link_url text,
  add column if not exists link_key text,
  add column if not exists link_handle text,
  add column if not exists redo_count integer not null default 0,
  add column if not exists resend_count integer not null default 0,
  add column if not exists reviewed_by uuid references public.profiles (id) on delete set null,
  add column if not exists reviewed_at timestamptz,
  add column if not exists quiz_answers jsonb;

alter table public.submissions drop constraint if exists submissions_status_check;
alter table public.submissions add constraint submissions_status_check
  check (status in ('pending_review', 'approved', 'returned', 'redo', 'rejected'));

-- Duplicate posts are flagged for the reviewer, not refused, so this is not unique.
create index if not exists idx_submissions_link_key on public.submissions (link_key) where link_key is not null;

-- -----------------------------------------------------------------------------
-- 4. Access functions (same rules as src/lib/course/content-rules.ts)
-- -----------------------------------------------------------------------------
-- May the signed-in person watch this lecture? Admin; a grant; for people in
-- a cohort, the lecture is shared with one of their cohorts; for people in no
-- cohort, an enrolment in its course or a lectures-only account.
create or replace function public.can_open_lesson(p_lesson uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select
    public.is_admin()
    or exists (select 1 from public.lesson_grants g where g.lesson_id = p_lesson and g.user_id = auth.uid())
    or case
      when exists (select 1 from public.cohort_members cm where cm.user_id = auth.uid()) then
        exists (
          select 1 from public.cohort_members cm
          join public.lesson_cohorts lc on lc.cohort_id = cm.cohort_id
          where cm.user_id = auth.uid() and lc.lesson_id = p_lesson
        )
      else
        exists (
          select 1 from public.lessons l
          join public.course_enrollments ce on ce.course_id = l.course_id and ce.user_id = auth.uid()
          where l.id = p_lesson
        )
        or exists (select 1 from public.profiles p where p.id = auth.uid() and p.scope = 'lectures_only')
    end;
$$;

-- May the signed-in person open course-wide content (a handout not tied to
-- one lecture)? Admin; enrolment; a lectures-only account; or at least one
-- lecture of this course shared with one of their cohorts or given to them.
create or replace function public.can_open_course(p_course uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select
    public.is_admin()
    or exists (select 1 from public.course_enrollments ce where ce.course_id = p_course and ce.user_id = auth.uid())
    or exists (select 1 from public.profiles p where p.id = auth.uid() and p.scope = 'lectures_only')
    or exists (
      select 1 from public.cohort_members cm
      join public.lesson_cohorts lc on lc.cohort_id = cm.cohort_id
      join public.lessons l on l.id = lc.lesson_id
      where cm.user_id = auth.uid() and l.course_id = p_course
    )
    or exists (
      select 1 from public.lesson_grants g
      join public.lessons l on l.id = g.lesson_id
      where g.user_id = auth.uid() and l.course_id = p_course
    );
$$;

revoke execute on function public.can_open_lesson(uuid) from public, anon;
revoke execute on function public.can_open_course(uuid) from public, anon;
grant execute on function public.can_open_lesson(uuid) to authenticated, service_role;
grant execute on function public.can_open_course(uuid) to authenticated, service_role;

-- -----------------------------------------------------------------------------
-- 5. Read rules for tasks and handouts
-- -----------------------------------------------------------------------------
drop policy if exists "assignments_select_published_and_enrolled" on public.assignments;
drop policy if exists "assignments_select_via_lesson" on public.assignments;
drop policy if exists "assignments_select_published_and_allowed" on public.assignments;
create policy "assignments_select_published_and_allowed" on public.assignments
  for select using (
    (select public.is_admin())
    or (
      is_published = true
      and exists (
        select 1 from public.lessons l
        join public.courses c on c.id = l.course_id
        where l.id = assignments.lesson_id and c.is_published = true and coalesce(l.status, '') not in ('hidden', 'live')
      )
      and public.can_open_lesson(assignments.lesson_id)
    )
  );

drop policy if exists "materials_select_published_and_enrolled" on public.materials;
drop policy if exists "materials_select_published_and_allowed" on public.materials;
create policy "materials_select_published_and_allowed" on public.materials
  for select using (
    (select public.is_admin())
    or (
      exists (select 1 from public.courses c where c.id = materials.course_id and c.is_published = true)
      and case
        when materials.lesson_id is null then public.can_open_course(materials.course_id)
        else public.can_open_lesson(materials.lesson_id)
      end
    )
  );

-- -----------------------------------------------------------------------------
-- 6. Hand-in rules
-- -----------------------------------------------------------------------------
-- Insert: own row, waiting for review, a published task of a published
-- course, and an open lecture this person may watch (no hand-ins to another
-- cohort's lecture, none marked accepted by the student).
drop policy if exists "submissions_insert_own" on public.submissions;
drop policy if exists "submissions_insert_published_lesson" on public.submissions;
drop policy if exists "submissions_insert_allowed_lesson" on public.submissions;
create policy "submissions_insert_allowed_lesson" on public.submissions
  for insert with check (
    (select auth.uid()) = user_id
    and status = 'pending_review'
    and exists (
      select 1 from public.assignments a
      join public.lessons l on l.id = a.lesson_id
      join public.courses c on c.id = l.course_id
      where a.id = submissions.assignment_id
        and c.is_published = true
        and (public.is_admin() or (a.is_published = true and coalesce(l.status, '') not in ('hidden', 'live')))
        and public.can_open_lesson(a.lesson_id)
    )
  );

-- Update: own row while it waits for review or after "Do it again"; a
-- student can only move it (back) to waiting for review.
drop policy if exists "submissions_update_own_while_pending" on public.submissions;
create policy "submissions_update_own_while_pending" on public.submissions
  for update
  using ((select auth.uid()) = user_id and status in ('pending_review', 'redo'))
  with check ((select auth.uid()) = user_id and status = 'pending_review');

drop policy if exists "submission_files_insert_owner_pending" on public.submission_files;
create policy "submission_files_insert_owner_pending" on public.submission_files
  for insert with check (exists (
    select 1 from public.submissions s
    where s.id = submission_files.submission_id and s.user_id = (select auth.uid()) and s.status in ('pending_review', 'redo')
  ));

drop policy if exists "submission_files_delete_owner_pending" on public.submission_files;
create policy "submission_files_delete_owner_pending" on public.submission_files
  for delete using (exists (
    select 1 from public.submissions s
    where s.id = submission_files.submission_id and s.user_id = (select auth.uid()) and s.status in ('pending_review', 'redo')
  ));

-- -----------------------------------------------------------------------------
-- 7. Hand-in guard (replaces the function behind the existing trigger
--    protect_submission_grading; the trigger itself stays).
--    Writes by the server key (auth.uid() is null) and by Super Admins pass.
-- -----------------------------------------------------------------------------
create or replace function public.protect_submission_grading()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  due timestamptz;
  late_ok boolean;
  lesson uuid;
begin
  if auth.uid() is null or public.is_super_admin() then
    return new;
  end if;
  select a.due_at, coalesce(a.allow_late, true), a.lesson_id into due, late_ok, lesson
    from public.assignments a where a.id = new.assignment_id;
  if tg_op = 'INSERT' then
    if lesson is null or not public.can_open_lesson(lesson) then
      raise exception 'This task is not part of your lectures.' using errcode = '42501';
    end if;
    if due is not null and due < now() and not late_ok then
      raise exception 'The due time has passed.' using errcode = '23514';
    end if;
    -- A student's own new hand-in always waits for review.
    new.status := 'pending_review';
    new.score := null;
    new.feedback := null;
    new.returned_at := null;
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.redo_count := 0;
    new.resend_count := 0;
    new.quiz_answers := null;
    new.submitted_at := now();
    new.is_late := coalesce(due < now(), false);
    return new;
  end if;
  -- A student may only move their hand-in (back) to waiting for review.
  if new.status is distinct from old.status and new.status <> 'pending_review' then
    raise exception 'Only a reviewer can change this.' using errcode = '42501';
  end if;
  new.user_id := old.user_id;
  new.assignment_id := old.assignment_id;
  new.score := old.score;
  new.feedback := old.feedback;
  new.returned_at := old.returned_at;
  new.reviewed_by := old.reviewed_by;
  new.reviewed_at := old.reviewed_at;
  new.redo_count := old.redo_count;
  new.resend_count := old.resend_count;
  new.quiz_answers := old.quiz_answers;
  if new.text_content is distinct from old.text_content
     or new.audio_storage_path is distinct from old.audio_storage_path
     or new.note is distinct from old.note
     or new.link_url is distinct from old.link_url
     or new.status is distinct from old.status then
    if due is not null and due < now() and not late_ok and old.status <> 'redo' then
      raise exception 'The due time has passed.' using errcode = '23514';
    end if;
    new.submitted_at := now();
    new.is_late := coalesce(due < now(), false);
  else
    new.submitted_at := old.submitted_at;
    new.is_late := old.is_late;
  end if;
  return new;
end;
$$;
revoke execute on function public.protect_submission_grading() from public, anon, authenticated;
drop trigger if exists protect_submission_grading on public.submissions;
create trigger protect_submission_grading
  before insert or update on public.submissions
  for each row execute function public.protect_submission_grading();

-- -----------------------------------------------------------------------------
-- 8. One hand-in per student per task; one task per lecture. Created only
--    when the data allows it and no equivalent unique index exists.
-- -----------------------------------------------------------------------------
do $$
declare
  dups integer;
begin
  if not exists (
    select 1 from pg_index i
    where i.indrelid = 'public.submissions'::regclass and i.indisunique
      and (select array_agg(a.attname::text order by a.attname) from pg_attribute a where a.attrelid = i.indrelid and a.attnum = any(i.indkey)) = array['assignment_id', 'user_id']
  ) then
    select count(*) into dups from (select 1 from public.submissions group by assignment_id, user_id having count(*) > 1) d;
    if dups = 0 then
      create unique index if not exists submissions_one_per_student on public.submissions (assignment_id, user_id);
    else
      raise notice 'submissions: % task and student pairs have more than one hand-in; unique index not created', dups;
    end if;
  end if;

  if not exists (
    select 1 from pg_index i
    where i.indrelid = 'public.assignments'::regclass and i.indisunique
      and (select array_agg(a.attname::text) from pg_attribute a where a.attrelid = i.indrelid and a.attnum = any(i.indkey)) = array['lesson_id']
  ) then
    select count(*) into dups from (select 1 from public.assignments group by lesson_id having count(*) > 1) d;
    if dups = 0 then
      create unique index if not exists assignments_one_per_lesson on public.assignments (lesson_id);
    else
      raise notice 'assignments: % lectures have more than one task; unique index not created', dups;
    end if;
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 9. Record that this file ran.
-- -----------------------------------------------------------------------------
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_13_lecture_tasks.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_13_lecture_tasks.sql');
  end if;
end $$;

commit;
