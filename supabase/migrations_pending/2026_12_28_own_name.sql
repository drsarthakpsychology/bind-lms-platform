-- A person's name is changed by the server: at the first details form, and after that only by an admin.
-- Paste after the website update of 28 December is live. Safe to run more than once. Changes no existing row.
-- If the website is ever set back to a version from before 28 December, paste the UNDO file first: the old version saves the name in another way.
begin;
set local lock_timeout = '5s';

create or replace function public.protect_profile_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- The server (no signed-in user) and admins may.
  if auth.uid() is not null and not public.is_admin() and new.name is distinct from old.name then
    raise exception 'Cannot change protected profile fields.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.protect_profile_name() from public, anon, authenticated;

drop trigger if exists protect_profile_name on public.profiles;
create trigger protect_profile_name
  before update on public.profiles
  for each row execute function public.protect_profile_name();

-- The details form keeps the same name. Until it is confirmed the student fills it in; then it stays.
create or replace function public.protect_details_name()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if auth.uid() is not null and not public.is_admin() and old.confirmed_at is not null
     and (new.full_name is distinct from old.full_name or new.confirmed_at is null) then
    raise exception 'Cannot change protected details.' using errcode = '42501';
  end if;
  return new;
end;
$$;
revoke all on function public.protect_details_name() from public, anon, authenticated;

drop trigger if exists protect_details_name on public.student_details;
create trigger protect_details_name
  before update on public.student_details
  for each row execute function public.protect_details_name();

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_28_own_name.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_28_own_name.sql');
  end if;
end $$;

commit;
