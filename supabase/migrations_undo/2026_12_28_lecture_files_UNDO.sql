-- Undo for 2026_12_28_lecture_files.sql: the list of video files is gone. No lecture and no video is deleted.
-- Before you paste this: files that wait to be removed then stay in the storage. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.lecture_files;
commit;
notify pgrst, 'reload schema';
