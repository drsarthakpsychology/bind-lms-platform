-- 2026_12_26_admin_today.sql
-- For Kavya's Today: remembers what an admin put off until later, and holds a notice for ten seconds so Undo works before the student is told. Only adds two tables. Safe to run twice.
-- The website and app keep working without it (Later is then off, and students are told at once, as now).
begin;
set local lock_timeout = '5s';

-- One line for each admin and card: when the card comes back. The card itself is always read from its own place,
-- so a card that was finished elsewhere never comes back.
create table if not exists public.admin_today_later (
  admin_id uuid not null references auth.users (id) on delete cascade,
  item_key text not null check (char_length(item_key) between 3 and 120),
  until timestamptz not null,
  created_at timestamptz not null default now(),
  primary key (admin_id, item_key)
);

-- Notices of a decision that wait for the Undo time. The words are emptied as soon as they are sent or dropped.
create table if not exists public.notice_holds (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid not null references auth.users (id) on delete cascade,
  item_key text not null check (char_length(item_key) between 3 and 120),
  -- The student the decision is about: Undo drops their notice.
  user_id uuid references auth.users (id) on delete cascade,
  notices jsonb not null default '[]'::jsonb,
  -- How the decision is taken back.
  undo jsonb,
  state text not null default 'held' check (state in ('held', 'sent', 'undone')),
  send_after timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists notice_holds_due on public.notice_holds (send_after) where state = 'held';
create index if not exists notice_holds_user on public.notice_holds (user_id);

-- Row rules. The server reads and writes with its own key; nobody signed in may touch these directly.
alter table public.admin_today_later enable row level security;
alter table public.notice_holds enable row level security;
revoke all on public.admin_today_later, public.notice_holds from anon, authenticated;
grant all on public.admin_today_later, public.notice_holds to service_role;
commit;
notify pgrst, 'reload schema';
