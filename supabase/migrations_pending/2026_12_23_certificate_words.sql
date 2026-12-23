-- The course certificate no longer says "Passed every module test with 80% or more" (the owner's rule of 23 Dec 2026: the admin gives it at any level). Changes one line of text. Safe to run twice.
update public.achievements
   set description = 'Completed the course with VIBHA School of Psychology.'
 where slug = 'course-certificate' and description = 'Passed every module test with 80% or more.';
