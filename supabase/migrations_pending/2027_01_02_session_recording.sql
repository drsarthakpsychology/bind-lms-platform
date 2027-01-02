-- Which lecture is the recording of a session. Only adds one empty column; changes no existing row. Safe to run twice.
-- Until a session has one, its page shows "All lectures" and everything works as before.
begin;
set local lock_timeout = '5s';

-- A lecture that is deleted takes only the link with it, never the session.
alter table public.clinic_sessions add column if not exists recording_lesson_id uuid references public.lessons (id) on delete set null;

commit;
notify pgrst, 'reload schema';
