/**
 * Putting a course's lectures in order in the editor: the plain rules behind
 * drag, the arrow keys and "Move to". No React and no database here.
 *
 * A course plays in (week, order) order. `Slot` is one lecture's place. Every
 * function takes the whole course in playing order and gives back the whole
 * course in its new order, numbered 1, 2, 3 from the top, so one save writes
 * the result and no two lectures share a number.
 */

export type Slot = { id: string; week: number; order: number };

/** The course in playing order: by week, then by number, then by id so equal numbers stay still. */
export function inOrder<T extends Slot>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => a.week - b.week || a.order - b.order || a.id.localeCompare(b.id));
}

function renumber(list: readonly Slot[]): Slot[] {
  return list.map((s, i) => ({ id: s.id, week: s.week, order: i + 1 }));
}

/**
 * Move one lecture to a week, in front of `beforeId` (a lecture of that week),
 * or to the end of the week when `beforeId` is null. An unknown lecture, or a
 * `beforeId` that is not in that week, changes nothing.
 */
export function moveLecture(list: readonly Slot[], id: string, to: { week: number; beforeId: string | null }): Slot[] {
  const sorted = inOrder(list);
  const item = sorted.find((s) => s.id === id);
  const week = Math.round(to.week);
  if (!item || !Number.isFinite(week) || week < 1 || to.beforeId === id) return renumber(sorted);
  const rest = sorted.filter((s) => s.id !== id);
  let at: number;
  if (to.beforeId) {
    at = rest.findIndex((s) => s.id === to.beforeId && s.week === week);
    if (at === -1) return renumber(sorted);
  } else {
    // After the last lecture of that week, or after every earlier week when the week is empty.
    at = rest.length;
    for (let i = 0; i < rest.length; i++) if (rest[i].week > week) { at = i; break; }
  }
  rest.splice(at, 0, { ...item, week });
  return renumber(rest);
}

/** Move to a week and a place in it (1 = first). A place past the end means last. */
export function moveToPlace(list: readonly Slot[], id: string, week: number, place: number): Slot[] {
  const others = inOrder(list).filter((s) => s.week === Math.round(week) && s.id !== id);
  const before = others[Math.max(0, Math.round(place) - 1)] ?? null;
  return moveLecture(list, id, { week, beforeId: before ? before.id : null });
}

/**
 * One step up or down (the arrow keys). Inside a week it swaps with its
 * neighbour; at the edge of a week it crosses into the week next to it (one
 * week at a time, so an empty week can be reached). Up from the very top
 * changes nothing.
 */
export function stepLecture(list: readonly Slot[], id: string, dir: "up" | "down"): Slot[] {
  const sorted = inOrder(list);
  const i = sorted.findIndex((s) => s.id === id);
  if (i === -1) return renumber(sorted);
  const me = sorted[i];
  if (dir === "up") {
    const prev = sorted[i - 1];
    if (prev && prev.week === me.week) return moveLecture(sorted, id, { week: me.week, beforeId: prev.id });
    if (me.week <= 1) return renumber(sorted);
    return moveLecture(sorted, id, { week: me.week - 1, beforeId: null });
  }
  const next = sorted[i + 1];
  if (next && next.week === me.week) {
    const after = sorted[i + 2];
    return moveLecture(sorted, id, { week: me.week, beforeId: after && after.week === me.week ? after.id : null });
  }
  const first = sorted.find((s) => s.week === me.week + 1);
  return moveLecture(sorted, id, { week: me.week + 1, beforeId: first ? first.id : null });
}

/**
 * Where a lecture goes when it is added to a week, or put in another week from
 * its editor: last in that week. The whole course comes back renumbered, so the
 * numbers rise with the week (students play by number alone). `id` may be a
 * lecture not in the list yet.
 */
export function placeAtEndOfWeek(list: readonly Slot[], id: string, week: number): Slot[] {
  const all = list.some((s) => s.id === id) ? list : [...list, { id, week: Math.max(1, Math.round(week) || 1), order: Number.MAX_SAFE_INTEGER }];
  return moveLecture(all, id, { week, beforeId: null });
}

/** Only the lectures whose week or number is different now: what one save has to write. */
export function orderChanges(before: readonly Slot[], after: readonly Slot[]): Slot[] {
  const was = new Map(before.map((s) => [s.id, s]));
  return after.filter((s) => {
    const w = was.get(s.id);
    return !w || w.week !== s.week || w.order !== s.order;
  });
}

/** Where a lecture sits, in words for a screen reader and the toast: "week 2, place 1 of 3". */
export function placeWords(list: readonly Slot[], id: string): string {
  const sorted = inOrder(list);
  const me = sorted.find((s) => s.id === id);
  if (!me) return "";
  const week = sorted.filter((s) => s.week === me.week);
  return `week ${me.week}, place ${week.findIndex((s) => s.id === id) + 1} of ${week.length}`;
}
