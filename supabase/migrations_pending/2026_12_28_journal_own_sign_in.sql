-- The journal opens only for the student's own password sign-in (and for an admin's test student).
-- Paste any time: the website and the app work the same before and after, older versions too. Safe to run more than once. Changes no row.
begin;
set local lock_timeout = '5s';

-- Added to the owner-only rule: both must hold.
drop policy if exists "journal_entries_own_sign_in" on public.journal_entries;
create policy "journal_entries_own_sign_in" on public.journal_entries
  as restrictive for all to public
  using (
    (select coalesce(auth.jwt() -> 'amr', '[]'::jsonb) @> '[{"method": "password"}]'::jsonb)
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_test is true)
  )
  with check (
    (select coalesce(auth.jwt() -> 'amr', '[]'::jsonb) @> '[{"method": "password"}]'::jsonb)
    or exists (select 1 from public.profiles p where p.id = (select auth.uid()) and p.is_test is true)
  );

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_28_journal_own_sign_in.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_28_journal_own_sign_in.sql');
  end if;
end $$;

commit;
