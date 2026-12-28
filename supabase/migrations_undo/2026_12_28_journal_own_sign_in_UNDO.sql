-- Undo for 2026_12_28_journal_own_sign_in.sql: only the owner-only rule stays. No entry is changed. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop policy if exists "journal_entries_own_sign_in" on public.journal_entries;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_28_journal_own_sign_in.sql';
  end if;
end $$;
commit;
