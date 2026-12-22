-- Practice answers: one save is stored whole or not at all, and only once.
-- Before, a save writes four tables one by one: a dropped connection half way lost a part
-- or counted the answer twice when the phone sent it again. The app uses this function
-- as soon as it exists and works as before until then. Changes no rows. Safe to run twice.
begin;
set local lock_timeout = '5s';

alter table public.skill_state add column if not exists client_id text;

-- Which saves are stored already (kept 30 days).
create table if not exists public.learn_saves (
  user_id uuid not null references auth.users (id) on delete cascade,
  client_id text not null,
  saved_at timestamptz not null default now(),
  primary key (user_id, client_id)
);
alter table public.learn_saves enable row level security;
revoke all on public.learn_saves from anon;
revoke all on public.learn_saves from authenticated;

create or replace function public.learn_model_save(
  p_user uuid,
  p_client text,
  p_skills jsonb,
  p_items jsonb,
  p_cards jsonb,
  p_confusions jsonb
) returns text
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_client is not null then
    insert into public.learn_saves (user_id, client_id) values (p_user, p_client) on conflict do nothing;
    if not found then
      return 'already';
    end if;
    delete from public.learn_saves where user_id = p_user and saved_at < now() - interval '30 days';
  end if;

  insert into public.skill_state (user_id, skill, theta, n, last_at, mastery, correct_days, client_id)
  select p_user, r.skill, r.theta, r.n, r.last_at, r.mastery, r.correct_days, p_client from jsonb_populate_recordset(null::public.skill_state, coalesce(p_skills, '[]'::jsonb)) r
  on conflict (user_id, skill) do update set theta = excluded.theta, n = excluded.n, last_at = excluded.last_at, mastery = excluded.mastery, correct_days = excluded.correct_days, client_id = excluded.client_id;
  insert into public.item_stats (item, b, n, updated_at)
  select r.item, r.b, r.n, r.updated_at from jsonb_populate_recordset(null::public.item_stats, coalesce(p_items, '[]'::jsonb)) r order by r.item
  on conflict (item) do update set b = excluded.b, n = excluded.n, updated_at = excluded.updated_at;
  insert into public.review_cards (user_id, item, stability, difficulty, due_at, last_at, reps, lapses)
  select p_user, r.item, r.stability, r.difficulty, r.due_at, r.last_at, r.reps, r.lapses from jsonb_populate_recordset(null::public.review_cards, coalesce(p_cards, '[]'::jsonb)) r
  on conflict (user_id, item) do update set stability = excluded.stability, difficulty = excluded.difficulty, due_at = excluded.due_at, last_at = excluded.last_at, reps = excluded.reps, lapses = excluded.lapses;
  insert into public.confusions (user_id, chosen, correct, n, last_at, skill)
  select p_user, r.chosen, r.correct, r.n, r.last_at, r.skill from jsonb_populate_recordset(null::public.confusions, coalesce(p_confusions, '[]'::jsonb)) r
  on conflict (user_id, chosen, correct) do update set n = excluded.n, last_at = excluded.last_at, skill = excluded.skill;

  return 'saved';
end;
$$;

revoke all on function public.learn_model_save(uuid, text, jsonb, jsonb, jsonb, jsonb) from public;
revoke all on function public.learn_model_save(uuid, text, jsonb, jsonb, jsonb, jsonb) from anon;
revoke all on function public.learn_model_save(uuid, text, jsonb, jsonb, jsonb, jsonb) from authenticated;
grant execute on function public.learn_model_save(uuid, text, jsonb, jsonb, jsonb, jsonb) to service_role;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_23_learn_model_save.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_23_learn_model_save.sql');
  end if;
end $$;

commit;
