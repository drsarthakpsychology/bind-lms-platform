-- Mock interview: save each answer as it is given and resume an unfinished panel.
-- Adds a client session id, a complete flag and an updated-at stamp to prep_interview_sessions,
-- then marks the sessions written under the old single-save model as complete.

alter table public.prep_interview_sessions add column if not exists session_id text;
alter table public.prep_interview_sessions add column if not exists complete boolean not null default false;
alter table public.prep_interview_sessions add column if not exists updated_at timestamptz not null default now();

-- Rows saved before this change had no session id and were always finished.
update public.prep_interview_sessions set complete = true where session_id is null;

create unique index if not exists prep_interview_sessions_session_id_idx on public.prep_interview_sessions (session_id) where session_id is not null;
