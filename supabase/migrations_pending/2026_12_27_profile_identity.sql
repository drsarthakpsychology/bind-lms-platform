-- A student can no longer change the email address (or the one lecture an account is limited to)
-- on their own profile row by writing to the database directly. The website and the app never do
-- this as the student: the server changes an address after the Super Admin asks for it.
-- Safe to run more than once. Changes no existing row. Works before and after the next website update.
begin;
set local lock_timeout = '5s';

create or replace function public.protect_profile_identity()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The server (no signed-in user) and admins may.
  if auth.uid() is not null and not public.is_admin() then
    if new.id is distinct from old.id
       or new.email is distinct from old.email
       or new.scope_lesson_id is distinct from old.scope_lesson_id then
      raise exception 'Cannot change protected profile fields.' using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;
revoke all on function public.protect_profile_identity() from public, anon, authenticated;

drop trigger if exists protect_profile_identity on public.profiles;
create trigger protect_profile_identity
  before update on public.profiles
  for each row execute function public.protect_profile_identity();

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_profile_identity.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_profile_identity.sql');
  end if;
end $$;

commit;
