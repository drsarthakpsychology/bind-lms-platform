-- Marks the saved Judgment calls again with the written answers (the old marks came from the item's name, not from a right answer).
-- Safe to run twice: the mark is worked out from the stored response each time, and only wrong marks change.
with answer_key(slug, side) as (
  values ('sct-1', 1), ('sct-2', 1), ('sct-3', 1), ('sct-4', 1), ('sct-5', 1), ('sct-6', -1)
)
update public.sct_attempts a
set scored = case when sign(a.response) = k.side then 1 else 0 end
from public.sct_items i
join answer_key k on k.slug = i.slug
where i.id = a.item_id
  and a.response is not null
  and a.scored is distinct from (case when sign(a.response) = k.side then 1 else 0 end);
