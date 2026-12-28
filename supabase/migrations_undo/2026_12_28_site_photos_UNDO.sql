-- Undo for 2026_12_28_site_photos.sql: the website shows no pictures, their addresses stop working, and which ones were hidden is forgotten.
-- The files stay in the two places "site-photos" and "site-photos-private", both closed now; empty them by hand in Storage. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.site_photos;
update storage.buckets set public = false where id = 'site-photos';
do $$
begin
  if to_regclass('public._migrations_applied') is not null then
    delete from public._migrations_applied where name = '2026_12_28_site_photos.sql';
  end if;
end $$;
commit;
notify pgrst, 'reload schema';
