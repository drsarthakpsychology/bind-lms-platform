-- =============================================================================
-- OPD call booking: a student asks for a call with the team (Help area).
-- =============================================================================
-- A student in an active cohort picks a date and time slot; the admin accepts
-- or rejects it. Additive and idempotent (safe to run twice): only a new
-- table, indexes and row security. Nothing is dropped or renamed.
--
-- Writes go through server actions with the service-role client, exactly like
-- doubts (src/lib/doubts), so the browser and the phone app have no direct
-- insert path. The "own" select policy keeps a student's own rows readable by
-- their session; everything else is admin-only.
-- =============================================================================

create table if not exists public.opd_call_bookings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  cohort_id uuid references public.cohorts (id) on delete set null,
  date date not null,
  time text not null,
  note text,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'rejected', 'completed')),
  decided_at timestamptz,
  decided_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists opd_call_bookings_user_idx on public.opd_call_bookings (user_id, created_at desc);
create index if not exists opd_call_bookings_status_idx on public.opd_call_bookings (status, date);
-- A slot cannot be double-booked: one pending or accepted row per date and time.
create unique index if not exists opd_call_bookings_slot_active_uidx
  on public.opd_call_bookings (date, time)
  where status in ('pending', 'accepted');
-- One student cannot hold two open bookings (pending or accepted).
create unique index if not exists opd_call_bookings_user_active_uidx
  on public.opd_call_bookings (user_id)
  where status in ('pending', 'accepted');

alter table public.opd_call_bookings enable row level security;

drop policy if exists "opd_call_bookings_own" on public.opd_call_bookings;
create policy "opd_call_bookings_own" on public.opd_call_bookings
  for select using (auth.uid() = user_id or public.is_admin());

drop policy if exists "opd_call_bookings_admin" on public.opd_call_bookings;
create policy "opd_call_bookings_admin" on public.opd_call_bookings
  for all using (public.is_admin()) with check (public.is_admin());
