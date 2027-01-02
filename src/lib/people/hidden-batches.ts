import "server-only";
import { loadRoster, type RosterRow } from "./roster-data";
import { adminSight } from "./sight";
import type { HiddenBatches } from "./hidden-batches-words";
import type { Sight } from "./visible";

/**
 * Running batches that are not ticked in "Batches I see", and who is left out of
 * the lists because of it. Lists say it in one line, so nobody seems lost.
 * Ended batches are not in it: they are gone on purpose.
 */
export function hiddenBatchesOf(everyone: readonly RosterRow[], sight: Pick<Sight, "batches" | "hiddenPeople">): HiddenBatches {
  const batches = sight.batches.filter((b) => !b.ended && !b.seen).map((b) => ({ id: b.id, name: b.name }));
  const name = new Map(batches.map((b) => [b.id, b.name]));
  const people = batches.length
    ? everyone.flatMap((r) => {
        const mine = r.cohorts.flatMap((c) => name.get(c.id) ?? []);
        return sight.hiddenPeople.has(r.id) && mine.length ? [{ id: r.id, name: r.name, email: r.email, roll: r.roll, mobile: r.mobile, batch: mine.join(", ") }] : [];
      })
    : [];
  return { batches, students: people.length, people };
}

/** Null when it could not be read: the list itself never waits on it or fails with it. Call only after the admin check. */
export async function loadHiddenBatches(): Promise<HiddenBatches | null> {
  try {
    const [roster, sight] = await Promise.all([loadRoster(), adminSight()]);
    return hiddenBatchesOf(roster.everyone ?? [], sight);
  } catch (e) {
    console.error("hidden batches:", e instanceof Error ? e.message : e);
    return null;
  }
}
