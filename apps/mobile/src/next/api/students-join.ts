/** The names and what stands beside them, put together. Pure: each side fact may still be on its way, or have failed. */
import { dayWords, todayIn } from "../kit/date";
import type * as S from "./students-types";

/** One side read: `data` undefined while it has never arrived. */
export type Side<T> = { data: T | undefined; failed: boolean };
export type Sides = { batches: Side<S.BatchInfo[]>; help: Side<S.HelpFact[]>; gone: Side<S.Student[]>; boards: Record<string, Side<S.OpdFact[]>> };

export const ENDED_UNCHECKED = "who has ended";
/** The server says it in words ("Messaged yesterday"); an older copy on the phone may hold a moment. */
const wroteOn = (said: string) => {
  const day = said.length === 10 ? said : todayIn(Date.parse(said));
  const words = dayWords(day, true);
  return words ? `You wrote ${words}` : said;
};

/** In two batches: the one that runs now comes first. The server lists them in no order, and every number here is for the first. */
const RANK = { running: 0, soon: 1, ended: 2 } as const;
export function runningFirst<T extends { id: string }>(mine: T[], all: Pick<S.BatchInfo, "id" | "state" | "starts">[]): T[] {
  if (mine.length < 2) return mine;
  const of = (x: T) => all.find((b) => b.id === x.id);
  return [...mine].sort((a, b) => RANK[of(a)?.state ?? "ended"] - RANK[of(b)?.state ?? "ended"] || (of(b)?.starts ?? "").localeCompare(of(a)?.starts ?? ""));
}

/** One student with their OPD facts and why they need help. `checked`: the OPD board of their batch has answered. */
export function withFacts(s: S.Student, opd: S.OpdFact | null, help: S.HelpFact | null, checked: boolean): S.Student {
  const on = !!opd?.onList && !s.lecturesOnly;
  const fixes = [...s.fixes];
  if (on && !opd.next && opd.left > 0) fixes.push("opdDay");
  if (on && opd.papersDue > 0) fixes.push("caseCount");
  const why = help?.reasons ?? [];
  return {
    ...s,
    opd: on,
    cases: opd?.cases ?? null,
    nextOpd: checked ? (opd?.next ? { ...opd.next, time: null } : null) : undefined,
    reasons: [...why, ...s.reasons.filter((r) => !why.some((w) => w.key === r.key))],
    fixes,
    already: s.already ?? (help?.wrote ? wroteOn(help.wrote) : null),
    wrote: s.wrote || !!help?.wrote,
  };
}

/** The batches the students themselves name: enough for the list while the batches cannot be read. */
export function batchesOfRows(students: S.Student[], named: S.Named[] = []): S.BatchInfo[] {
  const all = new Map<string, S.BatchInfo>();
  const add = (b: S.Named) => all.get(b.id) ?? (all.set(b.id, { id: b.id, name: b.name, state: "running", starts: null, ends: null, size: 0, hidden: false }), all.get(b.id)!);
  named.forEach(add);
  for (const s of students) for (const b of s.batches) add(b).size += 1;
  return [...all.values()];
}

export function joinSides(list: S.StudentList, side: Sides): S.StudentList {
  const known = side.batches.data;
  const mine = new Set(list.batches.map((b) => b.id));
  // A batch whose students are in the list is not hidden, whatever an older answer says: no name drops out because of it.
  const batches = known ? [...known.map((b) => (b.hidden && mine.has(b.id) ? { ...b, hidden: false } : b)), ...list.batches.filter((b) => !known.some((k) => k.id === b.id))] : list.batches;
  const opd = new Map(Object.entries(side.boards).flatMap(([id, b]) => (b.data ?? []).map((r) => [`${id} ${r.id}`, r] as const)));
  // In two batches: the facts of the one that runs now.
  const factOf = (s: S.Student) => s.batches.map((b) => opd.get(`${b.id} ${s.id}`)).find(Boolean) ?? null;
  const why = new Map((side.help.data ?? []).map((h) => [h.id, h]));
  const gone = side.gone.data ?? [];
  const away = new Set(gone.map((g) => g.id));
  const students = list.students
    .filter((s) => !away.has(s.id))
    .map((s) => ({ ...s, batches: runningFirst(s.batches, batches) }))
    .map((s) => withFacts(s, factOf(s), why.get(s.id) ?? null, s.batches.every((b) => !!side.boards[b.id]?.data)));
  const shut = batches.filter((b) => b.hidden && b.state !== "ended");
  const failed: [boolean, string][] = [
    [Object.values(side.boards).some((b) => b.failed), "cases and OPD days"],
    [side.help.failed, "who needs help"],
    [side.batches.failed, "the dates of the batches"],
    [side.gone.failed, ENDED_UNCHECKED],
  ];
  return {
    students: [...students, ...gone],
    batches,
    unchecked: failed.filter((f) => f[0]).map((f) => f[1]),
    hidden: list.hidden !== undefined ? list.hidden : known ? { batches: shut.map((b) => ({ id: b.id, name: b.name })), students: shut.reduce((n, b) => n + b.size, 0), people: [] } : null,
    helpKnown: !!side.help.data,
  };
}
