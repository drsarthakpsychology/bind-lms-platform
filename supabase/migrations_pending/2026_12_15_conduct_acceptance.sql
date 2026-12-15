-- 2026_12_15_conduct_acceptance.sql
-- What it does: remembers when a student agreed to the posting rules (the
-- code of conduct), so the rules show only before their first post in Doubts
-- or on the wall. Until this is pasted the rules show before every post and
-- posting still works.
-- Paste order: any time, after the website code with the rules step is live.
-- Safe to run twice.

alter table public.profiles
  add column if not exists conduct_accepted_at timestamptz;

comment on column public.profiles.conduct_accepted_at is
  'When the student agreed to the posting rules (code of conduct) before their first post in Doubts or on the wall. Null: not yet.';

-- Only the server may set it: a student cannot mark it themselves through the
-- data API. This is protect_profile_columns() as it is live (checked 15 Dec,
-- same as supabase/migrations_pending/rate_limit_anon_revoke.sql) with the new
-- column added; every column it already protected stays protected. The server
-- writes with the service role (auth.uid() is null), so it passes through.
create or replace function public.protect_profile_columns()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if NEW.role is distinct from OLD.role
      or NEW.scope is distinct from OLD.scope
      or NEW.status is distinct from OLD.status
      or NEW.is_test is distinct from OLD.is_test
      or NEW.cohort_ended_at is distinct from OLD.cohort_ended_at
      or NEW.expires_at is distinct from OLD.expires_at
      or NEW.conduct_accepted_at is distinct from OLD.conduct_accepted_at then
      raise exception 'Cannot change protected profile fields.';
    end if;
  end if;
  return NEW;
end;
$$;

-- The trigger already exists live; made again here so this file also works alone.
drop trigger if exists protect_profile_columns on public.profiles;
create trigger protect_profile_columns
  before update on public.profiles
  for each row execute function public.protect_profile_columns();

-- Tell the data API about the new column straight away.
notify pgrst, 'reload schema';
