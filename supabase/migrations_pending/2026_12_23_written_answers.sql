-- =============================================================================
-- Long and short answers: what each student wrote, on the server, so it can be
-- continued on another device, and answers sent to the teacher for marking.
--
-- written_answers  one row per student, question and try. `data` holds the
--                  plan, the answer, photo names and the self mark
--                  (src/lib/prep/written.ts). `rev` stops two devices saving
--                  at the same moment from wiping each other.
-- answer_reviews   an answer sent to the teacher, as it was when it was sent,
--                  and the teacher's marks on the same point list.
-- written-photos   private file place for photos of answers written on paper.
--
-- Only the server writes (service role). A student can read their own rows.
-- Additive and safe to run any number of times. Until it runs, answers stay
-- on the student's device and "Send to teacher" says it is not open yet.
-- =============================================================================

create table if not exists public.written_answers (
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('long', 'short')),
  item text not null check (char_length(item) between 1 and 120),
  n smallint not null check (n between 1 and 50),
  data jsonb not null check (pg_column_size(data) <= 1048576),
  words integer not null default 0,
  covered smallint not null default 0,
  total smallint not null default 0,
  done boolean not null default false,
  peeked boolean not null default false,
  rev integer not null default 1,
  edited_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  primary key (user_id, kind, item, n)
);
create index if not exists written_answers_user_edited_idx on public.written_answers (user_id, edited_at desc);

create table if not exists public.answer_reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('long', 'short')),
  item text not null check (char_length(item) between 1 and 120),
  n smallint not null check (n between 1 and 50),
  question text not null,
  points jsonb not null,
  marks jsonb not null,
  body text not null default '',
  photos jsonb not null default '[]'::jsonb,
  own_ticks jsonb not null default '[]'::jsonb,
  status text not null default 'sent' check (status in ('sent', 'marked')),
  ticks jsonb,
  comment text check (char_length(comment) <= 2000),
  marked_by uuid references auth.users (id) on delete set null,
  sent_at timestamptz not null default now(),
  marked_at timestamptz,
  unique (user_id, kind, item, n)
);
create index if not exists answer_reviews_waiting_idx on public.answer_reviews (status, sent_at);

alter table public.written_answers enable row level security;
alter table public.answer_reviews enable row level security;
revoke all on public.written_answers, public.answer_reviews from anon, authenticated;
grant select on public.written_answers, public.answer_reviews to authenticated;

drop policy if exists "written_answers_own_select" on public.written_answers;
create policy "written_answers_own_select" on public.written_answers for select using ((select auth.uid()) = user_id);
drop policy if exists "answer_reviews_own_select" on public.answer_reviews;
create policy "answer_reviews_own_select" on public.answer_reviews for select using ((select auth.uid()) = user_id or public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('written-photos', 'written-photos', false, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;
