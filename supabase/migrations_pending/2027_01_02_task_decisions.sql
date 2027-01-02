-- Lecture tasks: keeps every decision about a hand-in (day, decision, note), so earlier ones can be read again and files of an earlier try stay apart from the new ones.
-- Only adds one table, and copies the newest decision of each hand-in into it. Changes and deletes nothing. Safe to run twice.
-- The website and the app work without it: then only the newest note shows, as before.

begin;

create table if not exists public.submission_decisions (
  id uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions (id) on delete cascade,
  -- reopened: asked to do it again after it was accepted or not accepted. taken_back: the admin undid a decision.
  decision text not null check (decision in ('accepted', 'redo', 'rejected', 'returned', 'reopened', 'taken_back')),
  note text,
  decided_by uuid references public.profiles (id) on delete set null,
  decided_at timestamptz not null default now()
);
create index if not exists submission_decisions_of on public.submission_decisions (submission_id, decided_at desc);

-- Read and written by the server only, after its own checks.
alter table public.submission_decisions enable row level security;
revoke all on table public.submission_decisions from anon, authenticated;
grant select, insert on table public.submission_decisions to service_role;

-- The decision that stands on each hand-in today, and the last "Do it again" of work that was sent again since.
insert into public.submission_decisions (submission_id, decision, note, decided_by, decided_at)
select s.id,
       case s.status when 'approved' then 'accepted' when 'rejected' then 'rejected' when 'returned' then 'returned' else 'redo' end,
       s.feedback, s.reviewed_by, s.reviewed_at
from public.submissions s
where s.reviewed_at is not null
  and (s.status in ('approved', 'rejected', 'returned', 'redo') or (s.status = 'pending_review' and s.redo_count > 0))
  and not exists (select 1 from public.submission_decisions d where d.submission_id = s.id);

commit;
