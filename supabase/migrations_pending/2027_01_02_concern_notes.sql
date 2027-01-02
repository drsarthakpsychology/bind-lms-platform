-- Private concerns: notes only the admins see, and the kind line a student reads when one is closed without a reply.
-- Only adds two tables. Safe to run twice. Until it runs the notes box is not shown and everything else works.
begin;

-- The admins' own notes. A table of its own, so a note is never sent to a student with the conversation.
create table if not exists public.doubt_notes (
  id uuid primary key default gen_random_uuid(),
  doubt_id uuid not null references public.doubts (id) on delete cascade,
  author_id uuid references public.profiles (id) on delete set null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);
create index if not exists doubt_notes_doubt_idx on public.doubt_notes (doubt_id, created_at);

-- Closed without a reply: when, and the line for the student (may be empty).
create table if not exists public.doubt_closings (
  id uuid primary key default gen_random_uuid(),
  doubt_id uuid not null references public.doubts (id) on delete cascade,
  reason text check (char_length(reason) between 1 and 300),
  closed_by uuid references public.profiles (id) on delete set null,
  closed_at timestamptz not null default now()
);
create index if not exists doubt_closings_doubt_idx on public.doubt_closings (doubt_id, closed_at desc);

-- Row rules. The server reads and writes with its own key; nobody signed in may touch these directly.
alter table public.doubt_notes enable row level security;
alter table public.doubt_closings enable row level security;
revoke all on public.doubt_notes, public.doubt_closings from anon, authenticated;
grant all on public.doubt_notes, public.doubt_closings to service_role;
commit;
notify pgrst, 'reload schema';
