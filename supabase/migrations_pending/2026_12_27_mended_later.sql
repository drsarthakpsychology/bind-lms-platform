-- A mistake counts as fixed only when the right answer comes on a later day (in India) than the wrong one.
-- Wrong and then right on the same day gives nothing yet; right again on a later day counts it then, once.
-- Paste after 2026_12_27_live.sql. Changes no existing row. The site works without it. Safe to run twice.
begin;
set local lock_timeout = '5s';

-- The day a mistake was put right on the day it was made. Empty again once it has counted.
alter table public.answer_weeks add column if not exists mended_on date;
create index if not exists answer_weeks_mended on public.answer_weeks (user_id, item) where mended_on is not null;

create or replace function public.keep_answer_week()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_at timestamptz;
  v_item text;
  v_day date;
  v_wrong timestamptz; -- when it was wrong, if the answer before this one was wrong
  v_fixed boolean := false;
  v_mended date;
begin
  begin
    if tg_table_name = 'answer_history' then
      if new.last_correct is not true or new.tool like 'p:%' or new.tool in ('testing', 'placement', 'daily') then return null; end if;
      if tg_op = 'UPDATE' then
        if new.last_seen_at is not distinct from old.last_seen_at and new.seen_count = old.seen_count then return null; end if;
        if old.last_correct is false then v_wrong := old.last_seen_at; end if;
      end if;
      v_at := new.last_seen_at;
      v_item := new.tool || ':' || new.item;
    else
      if new.last_ok is not true or coalesce(new.right_n, 0) = 0 then return null; end if;
      if tg_op = 'UPDATE' then
        if coalesce(new.right_n, 0) <= coalesce(old.right_n, 0) then return null; end if;
        if old.last_ok is false then v_wrong := old.last_at; end if;
      end if;
      v_at := new.last_at;
      v_item := 'prep:' || new.item;
    end if;
    v_at := least(coalesce(v_at, now()), now());
    v_item := left(v_item, 260);
    v_day := (v_at at time zone 'Asia/Kolkata')::date;
    if v_wrong is not null then
      if (v_wrong at time zone 'Asia/Kolkata')::date < v_day then v_fixed := true; else v_mended := v_day; end if;
    else
      v_fixed := exists (select 1 from public.answer_weeks a where a.user_id = new.user_id and a.item = v_item and a.mended_on is not null and a.mended_on < v_day);
    end if;
    if v_fixed then
      update public.answer_weeks a set mended_on = null where a.user_id = new.user_id and a.item = v_item and a.mended_on is not null;
    end if;
    insert into public.answer_weeks as w (user_id, week, item, fixed, at, mended_on)
    values (new.user_id, date_trunc('week', v_day::timestamp)::date, v_item, v_fixed, v_at, v_mended)
    on conflict (user_id, week, item) do update
      set fixed = w.fixed or excluded.fixed, mended_on = coalesce(excluded.mended_on, w.mended_on)
      where (excluded.fixed and not w.fixed) or excluded.mended_on is not null;
  exception when others then
    null; -- a student's answer is never lost for the sake of points
  end;
  return null;
end $$;
revoke all on function public.keep_answer_week() from public;

do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_27_mended_later.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_27_mended_later.sql');
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
