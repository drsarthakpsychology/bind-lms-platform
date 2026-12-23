-- Lets the admin side correct a student's roll number (until this is pasted, the admin page says it cannot be changed yet).
-- Only the server's own admin key may change it, after the app has checked for a
-- Super Admin and kept a record. Everyone else is still refused, as before.
-- A deleted account's roll number may still only be cleared. Safe to run twice.
create or replace function public.protect_roll_number()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if old.roll_number is not null and new.roll_number is distinct from old.roll_number then
    if new.roll_number is null and old.block_reason = '[deleted]' and new.block_reason = '[deleted]' then
      return new;
    end if;
    if new.roll_number is not null and old.block_reason is distinct from '[deleted]' and coalesce(auth.role(), '') = 'service_role' then
      return new;
    end if;
    raise exception 'Roll number is immutable.';
  end if;
  return new;
end;
$$;
revoke all on function public.protect_roll_number() from public, anon;
