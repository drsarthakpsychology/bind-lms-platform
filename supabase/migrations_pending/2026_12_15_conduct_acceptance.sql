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

-- Tell the data API about the new column straight away.
notify pgrst, 'reload schema';
