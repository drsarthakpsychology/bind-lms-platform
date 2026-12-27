-- Undo for 2026_12_27_mended_later.sql: a mistake counts as fixed again as soon as the right answer comes, also on the same day.
-- Points already counted stay as they are. Only paste this if the owner decides to go back. Safe to run twice.
begin;
set local lock_timeout = '5s';

create or replace function public.keep_answer_week()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_at timestamptz;
  v_item text;
  v_fixed boolean := false;
begin
  begin
    if tg_table_name = 'answer_history' then
      if new.last_correct is not true or new.tool like 'p:%' or new.tool in ('testing', 'placement', 'daily') then return null; end if;
      if tg_op = 'UPDATE' then
        if new.last_seen_at is not distinct from old.last_seen_at and new.seen_count = old.seen_count then return null; end if;
        v_fixed := old.last_correct is false;
      end if;
      v_at := new.last_seen_at;
      v_item := new.tool || ':' || new.item;
    else
      if new.last_ok is not true or coalesce(new.right_n, 0) = 0 then return null; end if;
      if tg_op = 'UPDATE' then
        if coalesce(new.right_n, 0) <= coalesce(old.right_n, 0) then return null; end if;
        v_fixed := old.last_ok is false;
      end if;
      v_at := new.last_at;
      v_item := 'prep:' || new.item;
    end if;
    v_at := least(coalesce(v_at, now()), now());
    insert into public.answer_weeks as w (user_id, week, item, fixed, at)
    values (new.user_id, date_trunc('week', v_at at time zone 'Asia/Kolkata')::date, left(v_item, 260), v_fixed, v_at)
    on conflict (user_id, week, item) do update set fixed = true where excluded.fixed and not w.fixed;
  exception when others then
    null; -- a student's answer is never lost for the sake of points
  end;
  return null;
end $$;
revoke all on function public.keep_answer_week() from public;

drop index if exists public.answer_weeks_mended;
alter table public.answer_weeks drop column if exists mended_on;
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_27_mended_later.sql';
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
