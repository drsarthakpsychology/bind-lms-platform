-- Lets the admin change the facts of the public website (seats, start, contact, an optional price) with Undo, and collects students' own words with their consent. Only adds two tables. Safe to run twice.
-- The website keeps working without it: it then shows the first values, which stand in the code.
begin;
set local lock_timeout = '5s';

-- One row for each fact that was ever changed. A fact without a row has its first value from the code.
create table if not exists public.site_facts (
  key text primary key check (char_length(key) between 1 and 40),
  value jsonb not null,
  shown boolean not null default true,
  -- The value before, with who and when: what Undo puts back.
  before jsonb,
  rev integer not null default 1,
  changed_by uuid references auth.users (id) on delete set null,
  changed_by_name text,
  changed_at timestamptz not null default now()
);

-- One row for each student who was asked. It also remembers "no, thank you", so nobody is asked twice.
create table if not exists public.student_words (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  asked_at timestamptz not null default now(),
  -- The words as the student wrote them. Taken back: all three are emptied.
  afraid text check (afraid is null or char_length(afraid) <= 1000),
  can text check (can is null or char_length(can) <= 1000),
  tell text check (tell is null or char_length(tell) <= 1000),
  -- The student's consent.
  name_as text not null default 'none' check (name_as in ('full', 'first', 'none')),
  -- The name exactly as agreed. A later rename does not change it.
  name_text text check (name_text is null or char_length(name_text) <= 200),
  website boolean not null default false,
  -- The person said: I am 18 or older.
  adult boolean not null default false,
  sent_at timestamptz,
  taken_back_at timestamptz,
  -- The admin's answer, and what is shown of each answer.
  decision text check (decision is null or decision in ('yes', 'no')),
  use jsonb,
  decided_by uuid references auth.users (id) on delete set null,
  decided_by_name text,
  decided_at timestamptz,
  -- The student's yes to exactly the text in "use", or their no to a shorter one.
  student_ok_at timestamptz,
  student_no_at timestamptz,
  rev integer not null default 1,
  -- Nothing is ever shown without the student's yes and the admin's yes.
  constraint student_words_two_yes check (decision is distinct from 'yes' or (website and adult and sent_at is not null and use is not null)),
  constraint student_words_ok_needs_text check (student_ok_at is null or decision is not distinct from 'yes')
);
create index if not exists student_words_shown on public.student_words (decided_at desc) where student_ok_at is not null;

-- Row rules. The server reads and writes with its own key; nobody signed in may touch these directly.
alter table public.site_facts enable row level security;
alter table public.student_words enable row level security;
revoke all on public.site_facts, public.student_words from anon, authenticated;
grant all on public.site_facts, public.student_words to service_role;
commit;
notify pgrst, 'reload schema';
