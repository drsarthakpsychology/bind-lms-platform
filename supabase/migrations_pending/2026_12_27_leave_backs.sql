-- A Leave press that the student took back within 5 minutes is written down, so the admin can read it on the person's line.
-- Paste after 2026_12_26_day_life.sql. Changes no existing row. The site works without it. Safe to run twice.
begin;
set local lock_timeout = '5s';

create table if not exists public.clinic_leave_backs (
  session_id uuid not null references public.clinic_sessions (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  left_at timestamptz not null,
  back_at timestamptz not null,
  attempt_id text check (char_length(attempt_id) between 8 and 64),
  primary key (session_id, user_id, left_at)
);
create index if not exists clinic_leave_backs_user on public.clinic_leave_backs (user_id);
-- Only the server reads and writes it: row level security is on with no policies.
alter table public.clinic_leave_backs enable row level security;
revoke all on public.clinic_leave_backs from anon;
revoke all on public.clinic_leave_backs from authenticated;

-- Which Leave presses can still be taken back is asked every few seconds while an admin's page is open.
create index if not exists clinic_attendance_tapped on public.clinic_attendance (out_at) where out_method = 'tap';

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_leave_backs.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_leave_backs.sql');
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
