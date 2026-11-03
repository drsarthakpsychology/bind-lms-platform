-- =============================================================================
-- VIBHA Member badge + auto-award — additive
-- =============================================================================
-- A membership badge establishes that a student is an officially registered
-- member of VIBHA School of Psychology (not an academic qualification). The
-- credential is awarded to every eligible (non-test) student via the trigger on
-- registration; existing students are backfilled in a separate idempotent step.
-- =============================================================================

-- The trigger looks up the badge by slug at insert time, so seed it first.
insert into public.achievements (slug, type, title, description, icon, tone, requirements, enabled)
values ('membership-vibha-member', 'badge', 'VIBHA Member', 'Officially registered member of VIBHA School of Psychology.', '🎖️', 'blue', '{"kind":"membership"}'::jsonb, true)
on conflict (slug) do nothing;

create or replace function public.award_membership()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  ach_id uuid;
begin
  select id into ach_id from achievements where slug = 'membership-vibha-member' and enabled;
  if ach_id is null then
    return new;
  end if;
  insert into credentials (credential_id, user_id, achievement_id, type, status, student_name, issued_at, reason)
  values (
    replace(gen_random_uuid()::text, '-', '') || replace(gen_random_uuid()::text, '-', ''),
    new.id,
    ach_id,
    'badge',
    'issued',
    coalesce(nullif(new.name, ''), new.email, 'Student'),
    now(),
    'Membership credential'
  )
  on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists award_membership_trigger on public.profiles;
create trigger award_membership_trigger
  after insert on public.profiles
  for each row when (new.role = 'student' and new.is_test is distinct from true)
  execute function public.award_membership();
