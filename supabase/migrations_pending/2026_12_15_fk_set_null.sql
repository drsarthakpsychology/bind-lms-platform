-- Removing an admin no longer fails because they once approved practice content.
--
-- PASTE ORDER: any time, in any order with the other files. Tables that do not
-- exist on the live database are skipped.
--
-- What it does, in plain words: a few practice tables remember which admin
-- approved or corrected a row (cards, sim_cases and sct_items "approved_by",
-- scoring_corrections "corrected_by", pair_sessions "student_a" and
-- "student_b"). Their link to the person has no delete rule, so deleting that
-- admin's account fails with "Couldn't remove the account". After this file,
-- deleting the account keeps the row and empties the "who" field instead.
--
-- Only links whose column may be empty are changed. A column that must always
-- have a value (corrected_by, student_a and student_b are written that way) is
-- left exactly as it is, with a notice: emptying it would fail.
--
-- Safe to run twice: each link is looked up (the name is never assumed) and
-- changed only while it still has no delete rule. The new link cannot fail on
-- live rows: it is the same link on the same column, added first without
-- checking old rows, then checked (every value already points at a real person,
-- because the old link guaranteed it).

begin;

do $$
declare
  target record;
  fk record;
  col_num smallint;
  not_null boolean;
begin
  for target in
    select * from (values
      ('cards', 'approved_by'),
      ('sim_cases', 'approved_by'),
      ('sct_items', 'approved_by'),
      ('scoring_corrections', 'corrected_by'),
      ('pair_sessions', 'student_a'),
      ('pair_sessions', 'student_b')
    ) v(tbl, col)
  loop
    if to_regclass('public.' || target.tbl) is null then
      raise notice 'fk_set_null: table % not found; skipped', target.tbl;
      continue;
    end if;
    select a.attnum, a.attnotnull into col_num, not_null
    from pg_attribute a
    where a.attrelid = ('public.' || target.tbl)::regclass and a.attname = target.col and not a.attisdropped;
    if col_num is null then
      raise notice 'fk_set_null: column %.% not found; skipped', target.tbl, target.col;
      continue;
    end if;
    if not_null then
      raise notice 'fk_set_null: %.% must always have a value; left as it is', target.tbl, target.col;
      continue;
    end if;
    for fk in
      select c.conname, c.confdeltype, c.confrelid::regclass::text as ref,
        (select ra.attname from pg_attribute ra where ra.attrelid = c.confrelid and ra.attnum = c.confkey[1]) as ref_col
      from pg_constraint c
      where c.conrelid = ('public.' || target.tbl)::regclass
        and c.contype = 'f'
        and c.conkey = array[col_num]::smallint[]
    loop
      if fk.confdeltype in ('a', 'r') then
        execute format('alter table public.%I drop constraint %I', target.tbl, fk.conname);
        execute format('alter table public.%I add constraint %I foreign key (%I) references %s (%I) on delete set null not valid', target.tbl, fk.conname, target.col, fk.ref, fk.ref_col);
        execute format('alter table public.%I validate constraint %I', target.tbl, fk.conname);
        raise notice 'fk_set_null: %.% now empties when the person is deleted', target.tbl, target.col;
      else
        raise notice 'fk_set_null: %.% already has a delete rule (%); nothing changed', target.tbl, target.col, fk.confdeltype;
      end if;
    end loop;
    col_num := null;
  end loop;
end $$;

-- Record that this file ran.
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    insert into public._migrations_applied (name)
    select '2026_12_15_fk_set_null.sql'
    where not exists (select 1 from public._migrations_applied where name = '2026_12_15_fk_set_null.sql');
  end if;
end $$;

commit;
