-- SEC-1: let a deleted account's roll number be cleared.
-- The public "Delete your account" page promises the roll number goes. The
-- roll number is otherwise fixed for good; this keeps that rule for every
-- account except one already marked deleted ('[deleted]'), whose roll number
-- may only be set to empty, never changed to another value.
-- Safe to run twice (create or replace). The app works before this is pasted:
-- until then the roll number of a deleted account simply stays.
create or replace function public.protect_roll_number()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.roll_number is not null and new.roll_number is distinct from old.roll_number then
    if new.roll_number is null and old.block_reason = '[deleted]' and new.block_reason = '[deleted]' then
      return new;
    end if;
    raise exception 'Roll number is immutable.';
  end if;
  return new;
end;
$$;
revoke all on function public.protect_roll_number() from public, anon;

-- Accounts deleted before this was pasted (clean-up finished, address
-- cleared) still hold their roll number: clear it now. Safe to run twice.
update public.profiles
   set roll_number = null
 where block_reason = '[deleted]'
   and email is null
   and roll_number is not null;
