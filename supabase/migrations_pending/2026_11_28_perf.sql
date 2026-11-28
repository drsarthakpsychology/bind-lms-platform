-- Adds five indexes so busy pages (bell count, league points, sent messages, form emails, sort game) read faster.
-- Speed-ups for reads the website makes on busy pages. Indexes only: no data
-- changes, safe to run more than once, and the website works the same before
-- and after it runs (just faster after).
--
-- How to run: Supabase, SQL Editor, paste this whole file, Run.
--
-- Note: these are plain `create index` (not `concurrently`), because the SQL
-- Editor runs the file as one transaction and `concurrently` is not allowed
-- inside one. The tables are small today, so each index takes well under a
-- second; while one builds, writes to that table wait briefly.

-- League points read the whole platform's answers for a week by date
-- (src/lib/leagues/data.ts). Only a (user_id, created_at) index existed.
create index if not exists learn_events_created_idx
  on public.learn_events (created_at)
  where item is not null and ok is not null;

-- The bell count on every signed-in page: unread notifications for one person
-- (src/lib/shell/layout-data.ts).
create index if not exists notifications_user_unread_idx
  on public.notifications (user_id)
  where read_at is null;

-- Admin "sent messages" list: notifications that belong to a send, newest
-- first (src/lib/notify/send.ts).
create index if not exists notifications_batched_created_idx
  on public.notifications (created_at desc)
  where batch_id is not null;

-- Form responses "emailed" marks: email sends for one form
-- (src/lib/forms/emailed.ts).
-- (Only if the template_id column is there; its creating file is not in this folder.)
do $$
begin
  if exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'email_sends' and column_name = 'template_id') then
    create index if not exists email_sends_template_idx on public.email_sends (template_id) where template_id is not null;
  end if;
end $$;

-- Sort game cohort stats: one day's boards (src/app/(dashboard)/games/sort/actions.ts).
create index if not exists sort_results_day_board_idx
  on public.sort_results (day, mode, board_id, tier);
