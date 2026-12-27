-- The OPD team sees each other's numbers. Each student first sees one page that says so, and the admin can hide one person's number.
-- Until this has run, no number is shown to any team. Paste after 2026_12_23_team_updates.sql. Changes no existing row. Safe to run twice.
begin;
set local lock_timeout = '5s';

-- When the student saw the page. Empty: not yet, so the team does not see the number.
alter table public.clinic_phone_sharing add column if not exists told_at timestamptz;
-- The admin hid this number from the team.
alter table public.clinic_phone_sharing add column if not exists hidden_at timestamptz;
alter table public.clinic_phone_sharing add column if not exists hidden_by uuid references public.profiles (id) on delete set null;
-- The student's own message with a reason why the team should not have it: hidden at once, until the admin decides. Empty again after that.
alter table public.clinic_phone_sharing add column if not exists asked_doubt uuid references public.doubts (id) on delete set null;
create index if not exists clinic_phone_sharing_asked on public.clinic_phone_sharing (asked_doubt) where asked_doubt is not null;
-- They last came with an app that does not have the page yet, so the team reads why there is no number.
alter table public.clinic_phone_sharing add column if not exists old_app_at timestamptz;
-- The old yes or no is not asked any more.
alter table public.clinic_phone_sharing alter column share set default false;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_team_numbers.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_team_numbers.sql');
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
