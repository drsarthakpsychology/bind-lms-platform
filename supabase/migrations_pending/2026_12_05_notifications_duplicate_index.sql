-- Two identical indexes on notifications (user_id, created_at desc). Drop one.
-- Run this on its own (not inside begin/commit).
drop index concurrently if exists public.notifications_user_idx;
