-- The Blocks look, behind one switch (Settings, What students can open, Design).
-- Safe to run twice. Before it is run: admins see Blocks, students do not.
--   'live'     = admins only (this file sets it)
--   'unlocked' = everyone
--   'off'      = nobody
insert into public.feature_flags (key, status, enabled)
select 'look_blocks', 'live', false
where not exists (select 1 from public.feature_flags where key = 'look_blocks');
