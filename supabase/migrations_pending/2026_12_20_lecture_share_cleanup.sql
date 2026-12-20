-- Lecture sharing check, 20 Dec 2026 (read-only check of the live database).
--
-- What the check found:
--   * No lectures are given to single people (lesson_grants is empty), so
--     there are no leftover one-person grants to clean up.
--   * Cohort 2 still has 3 lectures from the "Cohort 1" course shared with
--     it: "Freud - Part 1", "Freud - Part 2" and "Freud Part -3" (plus its
--     own "Session 1"). Every Cohort 2 student can watch all 4 right now.
--
-- If those 3 Freud lectures were meant to be taken away from Cohort 2,
-- this file does it. It is ONLY needed if you want them gone. The easier way:
-- open Cohort 2 > Lectures on the website or in the app and switch them off
-- (each switch saves at once and has Undo).
--
-- Safe to run more than once. Nobody's progress is deleted: if the lectures
-- are shared again later, finished lectures still show as finished.

-- 1. Preview: what will be taken away (run this first, read the list).
select c.name as cohort, l.title as lecture, co.title as from_course
from public.lesson_cohorts lc
join public.cohorts c on c.id = lc.cohort_id
join public.lessons l on l.id = lc.lesson_id
left join public.courses co on co.id = l.course_id
where c.name = 'Cohort 2'
  and co.title = 'Cohort 1'
order by l.order_index;

-- 2. Take them away from Cohort 2 (students lose them on the website and in
--    the app at once; a video already playing stops within a minute).
delete from public.lesson_cohorts lc
using public.cohorts c, public.lessons l, public.courses co
where c.id = lc.cohort_id
  and l.id = lc.lesson_id
  and co.id = l.course_id
  and c.name = 'Cohort 2'
  and co.title = 'Cohort 1';
