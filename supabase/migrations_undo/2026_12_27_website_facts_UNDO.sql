-- Undo for 2026_12_27_website_facts.sql: removes the website's changed facts and all students' own words. They cannot be brought back.
-- The website then shows the first values from the code and no students' words. Only paste this if the owner decides to go back. Safe to run twice.
begin;
set local lock_timeout = '5s';
drop table if exists public.student_words;
drop table if exists public.site_facts;
commit;
notify pgrst, 'reload schema';
