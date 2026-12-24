-- =============================================================================
-- Notices in the phone's browser (24 Dec 2026).
--
-- Safe to run more than once. Changes no existing table. Before this runs (or
-- before the key WEB_PUSH_PRIVATE_KEY is on Vercel) the site works as it does
-- now and the switch for these notices is not shown.
--
-- One row per browser a student switched notices on in. Only the server reads
-- and writes it: the addresses in it must never reach another person.
-- =============================================================================
create table if not exists public.web_push_browsers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  endpoint text not null unique check (char_length(endpoint) <= 1000),
  p256dh text not null check (char_length(p256dh) <= 100),
  auth text not null check (char_length(auth) <= 40),
  -- Which sign-in it belongs to (a hash). Another sign-in: nothing more is sent here.
  session_hash text not null check (char_length(session_hash) = 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists web_push_browsers_user_idx on public.web_push_browsers (user_id, updated_at desc);
alter table public.web_push_browsers enable row level security;
revoke all on public.web_push_browsers from anon;
revoke all on public.web_push_browsers from authenticated;
