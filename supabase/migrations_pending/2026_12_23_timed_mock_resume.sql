-- Timed mock autosave and resume: each answer is autosaved into the attempt's
-- own answers/marked columns as the student answers, and on reload the current
-- in-progress attempt for a pattern is found by (student, pattern). The paper
-- and the original deadline already live on prep_mock_attempts (see
-- 2026_11_prep.sql), so the deadline is never reset by an autosave.
-- Adds an updated-at stamp (for "most recently active" resume ordering) and a
-- partial index for that lookup. Additive and safe to run twice.

alter table public.prep_mock_attempts add column if not exists updated_at timestamptz not null default now();

create index if not exists prep_mock_attempts_inprogress_idx
  on public.prep_mock_attempts (user_id, spec_id, updated_at desc)
  where submitted_at is null;
