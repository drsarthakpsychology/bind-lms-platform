-- Idempotency for retried practice answers: the save's stable id is stamped on
-- the rows it writes, so a retry after a partial success (for example the model
-- stored but history did not) stores once instead of double-counting.
-- Safe to run twice.
alter table public.answer_history add column if not exists client_id text;
create index if not exists answer_history_client_idx on public.answer_history (user_id, client_id);

alter table public.skill_state add column if not exists client_id text;
create index if not exists skill_state_client_idx on public.skill_state (user_id, client_id);
