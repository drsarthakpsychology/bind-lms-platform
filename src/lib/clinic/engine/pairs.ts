import "server-only";
import { allRows } from "@/lib/db/all-rows";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdPairBody, ClinicOpdPairMember, ClinicOpdPairResult, ClinicOpdPairSplitView } from "@/lib/app-api/contract";
import { cohortStudents, type Db, type Person } from "../data";
import { fmtSeat } from "./explain";
import { markOpdDirty, opdStepMissing } from "./guard";
import { recordEvent } from "./history";
import type { PairSplit } from "./types";

/**
 * Students who travel together (owner, 20 Dec). Only an admin links them (by
 * name or roll number); students never see or change a link, so nobody can
 * pair themselves with friends. The planner keeps linked students on the same
 * OPD session whenever it can (engine/plan.ts) and the board says why when it
 * cannot.
 *
 * Table clinic_opd_pairs (2026_12_20_opd_pairs_mail.sql): one row per linked
 * student, a student in at most one group per cohort. Before it is pasted
 * nothing is linked and linking answers in plain words that it needs the update.
 */

export const MAX_GROUP = 4;
export const PAIRS_NOT_READY = "Linking students who travel together starts once the OPD pairs database update is run.";

type Row = { cohort_id: string; user_id: string; pair_id: string };
type Err = { code?: string; message?: string } | null;

/** Each linked student's group id in this cohort, or null before the update. */
export async function readPairsOrNull(db: Db, cohortId: string): Promise<Map<string, string> | null> {
  const r = (await allRows<Row>(() => db.from("clinic_opd_pairs").select("cohort_id, user_id, pair_id").eq("cohort_id", cohortId).order("user_id"))) as { data: Row[] | null; error: Err };
  if (r.error) {
    if (opdStepMissing(r.error)) return null;
    throw new Error(r.error.message ?? "could not read the travel pairs");
  }
  return new Map((r.data ?? []).map((x) => [x.user_id, x.pair_id]));
}

/** Each linked student's group id in this cohort; empty before the update. */
export async function readPairs(db: Db, cohortId: string): Promise<Map<string, string>> {
  return (await readPairsOrNull(db, cohortId)) ?? new Map();
}

/** The other students each student travels with (for the board rows), names and rolls from `people`. */
export function travelsWith(pairs: ReadonlyMap<string, string>, people: ReadonlyMap<string, { name: string | null; roll: string | null }>): Map<string, ClinicOpdPairMember[]> {
  const groups = new Map<string, string[]>();
  for (const [u, g] of pairs) groups.set(g, [...(groups.get(g) ?? []), u]);
  const out = new Map<string, ClinicOpdPairMember[]>();
  for (const ids of groups.values()) {
    for (const u of ids) {
      const others = ids.filter((x) => x !== u).map((x) => ({ userId: x, name: people.get(x)?.name ?? null, roll: people.get(x)?.roll ?? null }));
      out.set(u, others.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "") || a.userId.localeCompare(b.userId)));
    }
  }
  return out;
}

/** "Asha, Ravi and Mira" */
export function namesList(names: readonly string[]): string {
  if (names.length <= 1) return names[0] ?? "";
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/** The planner's splits as plain lines for the admin: "Asha and Ravi split on Tue 5 Jan, morning: Ravi is away that day." */
export function splitViews(splits: readonly PairSplit[], nameOf: (id: string) => string | null, limitPerPair = 3): ClinicOpdPairSplitView[] {
  const n = (id: string) => nameOf(id)?.trim() || "A student";
  const perPair = new Map<string, number>();
  const out: ClinicOpdPairSplitView[] = [];
  for (const s of splits) {
    const seen = perPair.get(s.pairId) ?? 0;
    perPair.set(s.pairId, seen + 1);
    if (seen >= limitPerPair) continue;
    const everyone = [...s.together, ...s.apart.map((a) => a.userId)].map(n);
    const why = s.apart.map((a) => `${n(a.userId)} ${a.text}`).join("; ");
    out.push({ pairId: s.pairId, date: s.date, batch: s.batch, userIds: [...s.together, ...s.apart.map((a) => a.userId)], text: `${namesList(everyone)} split on ${fmtSeat(s)}: ${why}.` });
  }
  // "And more" per pair, so the board stays short.
  for (const [pairId, count] of perPair) {
    if (count > limitPerPair) out.push({ pairId, date: null, batch: null, userIds: [], text: `And ${count - limitPerPair} more days apart.` });
  }
  return out;
}

/** The students named by id or roll number, each a student of this cohort. */
export function pickStudents(people: readonly Person[], body: Pick<ClinicOpdPairBody, "userIds" | "rolls">): Person[] {
  const byId = new Map(people.map((p) => [p.userId, p]));
  const byRoll = new Map(people.filter((p) => p.roll).map((p) => [p.roll!.trim().toLowerCase(), p]));
  const out = new Map<string, Person>();
  for (const id of body.userIds ?? []) {
    const p = byId.get(id);
    if (!p) throw new ApiFail("not_found", "One of these students is not in this cohort. Reload and try again.");
    out.set(p.userId, p);
  }
  for (const roll of body.rolls ?? []) {
    const p = byRoll.get(roll.trim().toLowerCase());
    if (!p) throw new ApiFail("not_found", `No student in this cohort has roll number ${roll.trim()}. Check the number and try again.`);
    out.set(p.userId, p);
  }
  return [...out.values()];
}

function failWrite(e: Err): never {
  if (opdStepMissing(e)) throw new ApiFail("unavailable", PAIRS_NOT_READY);
  throw new Error(e?.message ?? "the travel pair was not saved");
}

const label = (p: Person) => p.name?.trim() || p.roll || "A student";

/**
 * Link students who travel together (POST /clinic/admin/opd/pairs). Two to four students. When one
 * of them already travels with others, the new ones join that group; students in two different
 * groups are refused (unlink one first). Marks the cohort for a re-plan.
 */
export async function linkPair(db: Db, actor: string, body: ClinicOpdPairBody, now: number): Promise<ClinicOpdPairResult> {
  const people = await cohortStudents(db, body.cohortId);
  const picked = pickStudents(people, body);
  const pairs = await readPairs(db, body.cohortId);
  const groups = [...new Set(picked.map((p) => pairs.get(p.userId)).filter((g): g is string => !!g))];
  if (groups.length > 1) {
    const [a, b] = groups.map((g) => picked.find((p) => pairs.get(p.userId) === g)!);
    throw new ApiFail("conflict", `${label(a!)} and ${label(b!)} are in different travel groups. Unlink one of them first.`);
  }
  const pairId = groups[0] ?? crypto.randomUUID();
  const members = new Set([...pairs].filter(([, g]) => g === pairId).map(([u]) => u));
  for (const p of picked) members.add(p.userId);
  if (members.size < 2) throw new ApiFail("bad_request", "Pick at least two students who travel together.");
  if (members.size > MAX_GROUP) throw new ApiFail("bad_request", `A travel group can have at most ${MAX_GROUP} students.`);
  const add = picked.filter((p) => pairs.get(p.userId) !== pairId);
  if (add.length) {
    const at = new Date(now).toISOString();
    const w = (await db.from("clinic_opd_pairs").upsert(add.map((p) => ({ cohort_id: body.cohortId, user_id: p.userId, pair_id: pairId, created_by: actor, created_at: at })), { onConflict: "cohort_id,user_id" })) as { error: Err };
    if (w.error) failWrite(w.error);
    for (const p of add) await recordEvent(db, { cohort_id: body.cohortId, user_id: p.userId, entity: "student", action: "pair_linked", actor, after: { pairId, with: [...members].filter((u) => u !== p.userId) } });
    await markOpdDirty(db, body.cohortId, "pair", now);
  }
  return groupView(people, pairId, members);
}

/**
 * Unlink one student from their travel group (DELETE /clinic/admin/opd/pairs/:userId). A group left
 * with one student is removed too. Answers the group as it was, so linking those students again is the Undo.
 */
export async function unlinkPair(db: Db, actor: string, cohortId: string, userId: string, now: number): Promise<ClinicOpdPairResult> {
  const people = await cohortStudents(db, cohortId);
  const pairs = await readPairs(db, cohortId);
  const pairId = pairs.get(userId);
  if (!pairId) throw new ApiFail("not_found", "This student is not linked to anyone. Reload and try again.");
  const members = new Set([...pairs].filter(([, g]) => g === pairId).map(([u]) => u));
  const left = [...members].filter((u) => u !== userId);
  const drop = left.length < 2 ? [...members] : [userId];
  const d = (await db.from("clinic_opd_pairs").delete().eq("cohort_id", cohortId).in("user_id", drop)) as { error: Err };
  if (d.error) failWrite(d.error);
  for (const u of drop) await recordEvent(db, { cohort_id: cohortId, user_id: u, entity: "student", action: "pair_unlinked", actor, before: { pairId, with: [...members].filter((x) => x !== u) } });
  await markOpdDirty(db, cohortId, "pair", now);
  return groupView(people, pairId, members);
}

function groupView(people: readonly Person[], pairId: string, members: ReadonlySet<string>): ClinicOpdPairResult {
  const byId = new Map(people.map((p) => [p.userId, p]));
  return {
    pairId,
    members: [...members]
      .map((u) => ({ userId: u, name: byId.get(u)?.name ?? null, roll: byId.get(u)?.roll ?? null }))
      .sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "") || a.userId.localeCompare(b.userId)),
  };
}
