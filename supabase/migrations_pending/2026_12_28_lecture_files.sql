-- Video files nobody needs any more leave the storage.
-- Safe to run more than once. Changes no existing row. The app and the website work before and after it.
begin;
set local lock_timeout = '5s';

-- Every uploaded video file, so an unfinished, replaced or deleted one is removed from the storage.
--    lesson_id has no link on purpose: the line must outlive a deleted lecture until its file is gone.
create table if not exists public.lecture_files (
  storage_key text primary key check (char_length(storage_key) <= 400),
  bucket text not null,
  course_id uuid,
  lesson_id uuid,
  upload_id text,
  file_name text,
  size_bytes bigint,
  state text not null default 'uploading' check (state in ('uploading', 'arrived', 'saved', 'replaced', 'dropped')),
  created_by uuid,
  created_at timestamptz not null default now(),
  touched_at timestamptz not null default now()
);
create index if not exists lecture_files_lesson on public.lecture_files (lesson_id);
create index if not exists lecture_files_state on public.lecture_files (state, touched_at);

-- Only the server reads and writes it.
alter table public.lecture_files enable row level security;
revoke all on public.lecture_files from anon, authenticated;
grant all on public.lecture_files to service_role;

commit;
notify pgrst, 'reload schema';
