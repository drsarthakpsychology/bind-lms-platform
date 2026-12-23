-- 2026_12_23_course_requests.sql
-- Lets students ask for a letter of recommendation, a printed certificate or a copy of their data, and lets the admin prepare them. Only adds three tables. Safe to run twice.
-- The website and app keep working without it (the page then says "Not switched on yet").
begin;
set local lock_timeout = '5s';

create table if not exists public.course_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('letter', 'certificate', 'data')),
  status text not null default 'waiting' check (status in ('waiting', 'preparing', 'ready', 'declined', 'withdrawn')),
  -- A printed certificate only: how far it has come.
  step text check (step is null or (kind = 'certificate' and step in ('printed', 'posted', 'collected'))),
  -- A letter only: what for, to whom, by when, a few lines from the student.
  purpose text check (purpose is null or char_length(purpose) <= 200),
  addressed_to text check (addressed_to is null or char_length(addressed_to) <= 200),
  needed_by date,
  about text check (about is null or char_length(about) <= 1500),
  -- A printed certificate only.
  delivery text check (delivery is null or delivery in ('post', 'collect')),
  credential_id text,
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) <= 300),
  -- A data copy only: the download closes after this.
  ready_until timestamptz,
  client_id text check (client_id is null or char_length(client_id) <= 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists course_requests_user on public.course_requests (user_id, created_at desc);
create index if not exists course_requests_queue on public.course_requests (status, created_at);
-- The same form sent twice is one request.
create unique index if not exists course_requests_once on public.course_requests (user_id, client_id) where client_id is not null;
-- One open request at a time for a printed certificate and for the data copy (letters can go to several places).
create unique index if not exists course_requests_one_open on public.course_requests (user_id, kind) where kind in ('certificate', 'data') and status in ('waiting', 'preparing');

-- Where to post a certificate. A table of its own, so only the admin can read it.
create table if not exists public.course_request_addresses (
  request_id uuid primary key references public.course_requests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  address text not null check (char_length(address) between 1 and 500),
  phone text not null check (char_length(phone) between 1 and 30),
  created_at timestamptz not null default now()
);
create index if not exists course_request_addresses_user on public.course_request_addresses (user_id);

-- The admin's draft of a letter. Students never read it.
create table if not exists public.course_request_letters (
  request_id uuid primary key references public.course_requests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 6000),
  updated_by uuid references auth.users (id) on delete set null,
  updated_at timestamptz not null default now()
);
create index if not exists course_request_letters_user on public.course_request_letters (user_id);

-- Row rules. The server does every write with its own key, so nobody signed in may write directly.
alter table public.course_requests enable row level security;
alter table public.course_request_addresses enable row level security;
alter table public.course_request_letters enable row level security;

drop policy if exists course_requests_own_select on public.course_requests;
create policy course_requests_own_select on public.course_requests for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists course_requests_admin_select on public.course_requests;
create policy course_requests_admin_select on public.course_requests for select to authenticated using ((select public.is_admin()));

drop policy if exists course_request_addresses_admin_select on public.course_request_addresses;
create policy course_request_addresses_admin_select on public.course_request_addresses for select to authenticated using ((select public.is_super_admin()));

drop policy if exists course_request_letters_admin_select on public.course_request_letters;
create policy course_request_letters_admin_select on public.course_request_letters for select to authenticated using ((select public.is_admin()));

revoke all on public.course_requests, public.course_request_addresses, public.course_request_letters from anon;
revoke insert, update, delete, truncate on public.course_requests, public.course_request_addresses, public.course_request_letters from authenticated;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_23_course_requests.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_23_course_requests.sql');
  end if;
end $$;

commit;
