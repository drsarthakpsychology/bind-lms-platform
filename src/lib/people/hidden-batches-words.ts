/** Somebody who is only in a hidden batch: enough to answer a search. */
export type HiddenPerson = { id: string; name: string; email: string; roll: string | null; mobile: string | null; batch: string };
export type HiddenBatches = { batches: { id: string; name: string }[]; students: number; people: HiddenPerson[] };

/** "1 batch is hidden (70 students)." The app says the same words (apps/mobile/src/next/students/logic.ts). */
export function hiddenLine(h: Pick<HiddenBatches, "batches" | "students">): string {
  const n = h.batches.length;
  return `${n} ${n === 1 ? "batch is" : "batches are"} hidden (${h.students} ${h.students === 1 ? "student" : "students"}).`;
}

/** Who of the hidden batches a search would have found. */
export function findHidden(h: HiddenBatches | null | undefined, q: string): HiddenPerson[] {
  const needle = q.trim().toLowerCase().replace(/\s+/g, " ");
  return needle && h ? h.people.filter((p) => `${p.name} ${p.email} ${p.roll ?? ""} ${p.mobile ?? ""}`.toLowerCase().includes(needle)) : [];
}

/** "Asha Rao is in Batch B, which is hidden." */
export function foundHiddenLine(found: readonly HiddenPerson[]): string {
  const one = found[0];
  if (!one) return "";
  return found.length === 1 ? `${one.name} is in ${one.batch}, which is hidden.` : `${found.length} students in hidden batches match.`;
}
