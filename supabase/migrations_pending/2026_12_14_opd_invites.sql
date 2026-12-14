-- OPD preference invite list and save once. Safe to run twice. Only adds.
--
-- Run after 2026_12_14_opd_rounds.sql. Two things:
-- 1. An invite list per OPD round, and the round's mode. "list" (invite only):
--    only the students on the list see the OPD preference form, the popup and
--    the notices; an empty list means nobody. "everyone": every student of the
--    cohort, as before. Rounds that already have invite rows become "list".
-- 2. Save once. A student's saved answer is locked; only the Super Admin can
--    change it, or press "Let them change it" to unlock it for one more save.
--    Answers saved before this step count as saved and locked (default true).
--
-- Row level security as on the other clinic tables: any admin reads, only the
-- Super Admin writes through RLS, a student reads only their own row. The
-- server writes with the service role after its own Super Admin checks
-- (src/lib/clinic/rounds.ts).

-- 1. The invite list.
create table if not exists public.clinic_opd_round_invites (
  round_id uuid not null references public.clinic_opd_rounds (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  email text,
  added_by uuid references auth.users (id) on delete set null,
  added_at timestamptz not null default now(),
  primary key (round_id, user_id)
);
create index if not exists clinic_opd_round_invites_user on public.clinic_opd_round_invites (user_id);

-- The round's mode (default "everyone", as rounds worked before this step).
alter table public.clinic_opd_rounds add column if not exists invite_mode text not null default 'everyone';
do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'clinic_opd_rounds_invite_mode_check') then
    alter table public.clinic_opd_rounds add constraint clinic_opd_rounds_invite_mode_check
      check (invite_mode in ('list', 'everyone'));
  end if;
end $$;
update public.clinic_opd_rounds r set invite_mode = 'list'
  where r.invite_mode <> 'list'
    and exists (select 1 from public.clinic_opd_round_invites i where i.round_id = r.id);

-- 2. Save once: the lock on each answer.
alter table public.clinic_opd_round_prefs add column if not exists locked boolean not null default true;
alter table public.clinic_opd_round_prefs add column if not exists unlocked_by uuid references auth.users (id) on delete set null;
alter table public.clinic_opd_round_prefs add column if not exists unlocked_at timestamptz;

-- -----------------------------------------------------------------------------
-- Row level security for the invite list
-- -----------------------------------------------------------------------------
alter table public.clinic_opd_round_invites enable row level security;
revoke all on public.clinic_opd_round_invites from anon;
grant select, insert, update, delete on public.clinic_opd_round_invites to authenticated;

drop policy if exists "clinic_opd_round_invites_admin_select" on public.clinic_opd_round_invites;
create policy "clinic_opd_round_invites_admin_select" on public.clinic_opd_round_invites
  for select to authenticated using (public.is_admin());

drop policy if exists "clinic_opd_round_invites_super_write" on public.clinic_opd_round_invites;
create policy "clinic_opd_round_invites_super_write" on public.clinic_opd_round_invites
  for all to authenticated using (public.is_super_admin()) with check (public.is_super_admin());

-- A student reads only their own row.
drop policy if exists "clinic_opd_round_invites_own_select" on public.clinic_opd_round_invites;
create policy "clinic_opd_round_invites_own_select" on public.clinic_opd_round_invites
  for select to authenticated using ((select auth.uid()) = user_id);
