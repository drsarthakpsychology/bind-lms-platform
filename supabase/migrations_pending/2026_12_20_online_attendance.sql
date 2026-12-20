-- 2026_12_20_online_attendance.sql
-- Online attendance for in-person classes: students ask "I will watch the recording" for a class, the admin approves, or the admin marks students online present (past or future classes). Online counts as full present. Only adds. Safe to run twice.
--
-- Paste outside class hours. If it stops with "lock timeout", wait a minute and paste it again.
-- The website and app keep working without it (the new screens then say "Not switched on yet").
-- Undo: supabase/migrations_undo/2026_12_20_online_attendance_UNDO.sql
begin;
set local lock_timeout = '5s';

-- A student's request to attend one class online (they watch the recording).
create table if not exists public.clinic_online_requests (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  reason text check (reason is null or char_length(reason) <= 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'withdrawn')),
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- One live request per student per class (a withdrawn one does not count).
create unique index if not exists clinic_online_requests_one_live on public.clinic_online_requests (user_id, session_id) where status in ('pending', 'approved', 'declined');
create index if not exists clinic_online_requests_queue on public.clinic_online_requests (cohort_id, status, created_at);
create index if not exists clinic_online_requests_session on public.clinic_online_requests (session_id);

-- One admin action that can be undone as a whole (an approve or decline of many, or an assign).
create table if not exists public.clinic_online_batches (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  kind text not null check (kind in ('assign', 'decide')),
  actor uuid references auth.users (id) on delete set null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  undone_at timestamptz
);
create index if not exists clinic_online_batches_cohort on public.clinic_online_batches (cohort_id, created_at desc);

-- Online present for one student in one class: who gave it and why. Applied to attendance once
-- the class is over (a future class keeps it waiting; a scan in person always wins).
create table if not exists public.clinic_online_marks (
  id uuid primary key default gen_random_uuid(),
  cohort_id uuid not null references public.cohorts (id) on delete cascade,
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  session_date date not null,
  source text not null check (source in ('request', 'admin')),
  request_id uuid references public.clinic_online_requests (id) on delete set null,
  batch_id uuid references public.clinic_online_batches (id) on delete set null,
  reason text check (reason is null or char_length(reason) <= 300),
  granted_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  applied_at timestamptz,
  outcome text check (outcome is null or outcome in ('online', 'in_person')),
  unique (session_id, user_id)
);
-- When the student was told (marks the admin gives are told 2 minutes after they count, so an Undo in that time sends nothing).
alter table public.clinic_online_marks add column if not exists notified_at timestamptz;
create index if not exists clinic_online_marks_tell on public.clinic_online_marks (cohort_id) where notified_at is null and applied_at is not null;
create index if not exists clinic_online_marks_due on public.clinic_online_marks (cohort_id, session_date) where applied_at is null;
create index if not exists clinic_online_marks_user on public.clinic_online_marks (user_id);
create index if not exists clinic_online_marks_batch on public.clinic_online_marks (batch_id);
create index if not exists clinic_online_marks_request on public.clinic_online_marks (request_id);

-- Attendance rows: in person (default) or online, and the online mark that made it.
alter table public.clinic_attendance add column if not exists mode text not null default 'in_person';
alter table public.clinic_attendance add column if not exists online_mark_id uuid;
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'clinic_attendance_mode_check' and conrelid = 'public.clinic_attendance'::regclass) then
    alter table public.clinic_attendance add constraint clinic_attendance_mode_check check (mode in ('in_person', 'online'));
  end if;
  if not exists (select 1 from pg_constraint where conname = 'clinic_attendance_online_mark_fkey' and conrelid = 'public.clinic_attendance'::regclass) then
    alter table public.clinic_attendance add constraint clinic_attendance_online_mark_fkey foreign key (online_mark_id) references public.clinic_online_marks (id) on delete set null;
  end if;
end $$;
create index if not exists clinic_attendance_online_mark on public.clinic_attendance (online_mark_id) where online_mark_id is not null;

-- Row rules: the server does every write (service role). Admins read; a student reads their own.
alter table public.clinic_online_requests enable row level security;
alter table public.clinic_online_marks enable row level security;
alter table public.clinic_online_batches enable row level security;

drop policy if exists clinic_online_requests_admin_select on public.clinic_online_requests;
create policy clinic_online_requests_admin_select on public.clinic_online_requests for select to authenticated using ((select public.is_admin()));
drop policy if exists clinic_online_requests_own_select on public.clinic_online_requests;
create policy clinic_online_requests_own_select on public.clinic_online_requests for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists clinic_online_requests_super_write on public.clinic_online_requests;
create policy clinic_online_requests_super_write on public.clinic_online_requests for all to authenticated using ((select public.is_super_admin())) with check ((select public.is_super_admin()));

drop policy if exists clinic_online_marks_admin_select on public.clinic_online_marks;
create policy clinic_online_marks_admin_select on public.clinic_online_marks for select to authenticated using ((select public.is_admin()));
drop policy if exists clinic_online_marks_own_select on public.clinic_online_marks;
create policy clinic_online_marks_own_select on public.clinic_online_marks for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists clinic_online_marks_super_write on public.clinic_online_marks;
create policy clinic_online_marks_super_write on public.clinic_online_marks for all to authenticated using ((select public.is_super_admin())) with check ((select public.is_super_admin()));

drop policy if exists clinic_online_batches_admin_select on public.clinic_online_batches;
create policy clinic_online_batches_admin_select on public.clinic_online_batches for select to authenticated using ((select public.is_admin()));
drop policy if exists clinic_online_batches_super_write on public.clinic_online_batches;
create policy clinic_online_batches_super_write on public.clinic_online_batches for all to authenticated using ((select public.is_super_admin())) with check ((select public.is_super_admin()));

revoke all on public.clinic_online_requests from anon;
revoke all on public.clinic_online_marks from anon;
revoke all on public.clinic_online_batches from anon;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_20_online_attendance.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_20_online_attendance.sql');
  end if;
end $$;

commit;
