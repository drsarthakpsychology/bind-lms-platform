-- Keeps the first day an admin picks for a student, so only a picked day leaves earlier classes out. Students with no picked day stay exactly as they are. Safe to run twice.
begin;
set local lock_timeout = '5s';
alter table public.cohort_members add column if not exists first_day date;
comment on column public.cohort_members.first_day is 'The first day an admin picked for this student in this batch. Empty: none picked, every day of the batch counts.';
-- Days picked before this ran were saved as midnight in India. (Checked 23 Dec 2026: no student had one.)
update public.cohort_members
   set first_day = (added_at at time zone 'Asia/Kolkata')::date
 where first_day is null
   and (added_at at time zone 'Asia/Kolkata')::time = time '00:00';
commit;
notify pgrst, 'reload schema';
