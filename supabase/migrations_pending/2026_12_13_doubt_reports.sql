-- Lets students report a doubt, an answer on a doubt, or the person who wrote it, using the same reports list as the class wall. Safe to run twice.

alter table public.wall_reports add column if not exists doubt_id uuid references public.doubts (id) on delete cascade;
alter table public.wall_reports add column if not exists doubt_reply_id uuid references public.doubt_replies (id) on delete cascade;
alter table public.wall_reports add column if not exists reported_user_id uuid references public.profiles (id) on delete cascade;
-- null or 'content' = the post, doubt or answer itself; 'person' = the person who wrote it.
alter table public.wall_reports add column if not exists about text;

alter table public.wall_reports drop constraint if exists wall_reports_about_check;
alter table public.wall_reports add constraint wall_reports_about_check check (about is null or about in ('content', 'person'));

create index if not exists wall_reports_doubt_idx on public.wall_reports (doubt_id) where doubt_id is not null;
create index if not exists wall_reports_open_idx on public.wall_reports (created_at) where status = 'open';

-- One open report per student for the same thing.
create unique index if not exists wall_reports_doubt_once on public.wall_reports (reported_by, doubt_id, coalesce(doubt_reply_id, '00000000-0000-0000-0000-000000000000'::uuid), coalesce(about, 'content'))
  where doubt_id is not null and status = 'open';

alter table public.wall_reports enable row level security;

-- A student adds only their own report and reads only their own. Admins read all. Only the Super Admin resolves.
drop policy if exists "wall_reports_insert_own" on public.wall_reports;
create policy "wall_reports_insert_own" on public.wall_reports
  for insert with check ((select auth.uid()) = reported_by);

drop policy if exists "wall_reports_select_own_or_admin" on public.wall_reports;
create policy "wall_reports_select_own_or_admin" on public.wall_reports
  for select using (((select auth.uid()) = reported_by) or (select public.is_admin()));

drop policy if exists "wall_reports_update_super_admin" on public.wall_reports;
create policy "wall_reports_update_super_admin" on public.wall_reports
  for update using ((select public.is_super_admin())) with check ((select public.is_super_admin()));
