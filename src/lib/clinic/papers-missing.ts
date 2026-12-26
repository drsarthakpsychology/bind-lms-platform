import "server-only";
import { z } from "zod";
import type { ClinicBatch, ClinicVisit } from "@/lib/app-api/contract";
import type { OpdDaySettings, PapersMissing, PapersMissingBody, PapersMissingList, PapersMissingResult } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { batchIdFor, onceId } from "@/lib/notify/send";
import { adminCohort, assertSandbox, chunk, cohortStudents, loadBundle, must, myVisits, opdTaking, todayOf, type Bundle, type Db, type Person } from "./data";
import { daySettings, needDay, softDay, type DayRes } from "./day-settings";
import { fmtDay } from "./opd-day-memory";
import { assertCohortOpen } from "./papers/records";
import { addDays, daysBetween } from "./time";
import { sentBackNotes } from "./visit-cases";
import type { AssignmentRow } from "./types";

/**
 * OPD days without papers (owner, 26 Dec 2026): the student is reminded on one
 * day, and a few days later a card waits for him until he decides. The numbers
 * follow the batch's own last date (./day-settings.ts). Only OPD days from the
 * day the switch went on. Reading and reminding only: nothing here marks
 * anybody absent or changes a count.
 */
type Wait = { assignment_id: string; cohort_id: string; user_id: string; more_until: string | null; settled_at: string | null };
export const MORE_DAYS_MAX = 14;
export const papersMissingSchema = z.discriminatedUnion("action", [
  z.object({ assignmentId: z.string().uuid(), action: z.literal("more_days"), days: z.number().int().min(1).max(MORE_DAYS_MAX) }).strict(),
  z.object({ assignmentId: z.string().uuid(), action: z.enum(["leave_it", "undo"]) }).strict(),
]);

/** The once-only key of the reminder for one OPD day. */
export const reminderBatch = (assignmentId: string) => batchIdFor(`opd-papers-missing:${assignmentId}`);

export type Missing = { person: Person; visit: ClinicVisit; daysAgo: number; wait: Wait | null };

/** Nothing sent for a day that is over. Not on leave, not cancelled, not marked absent, not with the admin. */
const isMissing = (v: ClinicVisit) => v.state === "due" && !v.sent && !v.log;

/** Every OPD day without papers since the switch went on, at least `from` days ago. `b` may be handed in. */
export async function missingPapers(db: Db, cohortId: string, s: OpdDaySettings, from: number, now: number, given?: Bundle): Promise<Missing[]> {
  if (!s.papersAuto || !s.papersFrom) return [];
  const today = todayOf(now);
  const [b, people, taking, waits] = await Promise.all([
    given ?? loadBundle(db, cohortId, undefined, { now }),
    cohortStudents(db, cohortId),
    opdTaking(db, cohortId),
    db.from("clinic_paper_waits").select("*").eq("cohort_id", cohortId) as PromiseLike<DayRes<Wait[]>>,
  ]);
  const waitOf = new Map((softDay(waits, []) ?? []).map((w) => [w.assignment_id, w]));
  const out: Missing[] = [];
  for (const person of people) {
    if (taking && !taking.has(person.userId)) continue;
    const late = myVisits(b, person.userId, today).filter((v) => isMissing(v) && v.date >= s.papersFrom! && daysBetween(v.date, today) >= from);
    if (!late.length) continue;
    // One he sent back himself was told then: it is not "no papers".
    const maybe = late.filter((v) => v.back).map((v) => v.assignmentId);
    const back = maybe.length ? await sentBackNotes(db, person.userId, maybe) : new Map<string, string | null>();
    for (const visit of late) if (!back.has(visit.assignmentId)) out.push({ person, visit, daysAgo: daysBetween(visit.date, today), wait: waitOf.get(visit.assignmentId) ?? null });
  }
  return out.sort((x, y) => x.visit.date.localeCompare(y.visit.date) || (x.person.name ?? "").localeCompare(y.person.name ?? ""));
}

/** The cards: past the card day, not settled, and the extra days are over. */
export async function lateCards(db: Db, cohortId: string, s: OpdDaySettings, now: number, given?: Bundle): Promise<Missing[]> {
  const today = todayOf(now);
  return (await missingPapers(db, cohortId, s, s.papersCardDay, now, given)).filter((m) => !m.wait?.settled_at && !(m.wait?.more_until && m.wait.more_until >= today));
}

/** GET /clinic/admin/opd/papers-missing */
export async function papersMissing(db: Db, cohort: string | null, canWrite: boolean, now: number): Promise<PapersMissingList> {
  const { cohortId } = await adminCohort(db, cohort);
  const none: PapersMissingList = { v: 1, ready: false, on: false, canWrite, cohortId, items: [] };
  if (!cohortId) return none;
  const s = await daySettings(db, cohortId);
  const list = await lateCards(db, cohortId, s, now);
  const [told, taps] = await Promise.all([remindedAt(db, list), tapsOf(db, cohortId, list)]);
  const items = list.map(({ person, visit, daysAgo, wait }): PapersMissing => {
    const t = taps.get(`${person.userId}|${visit.date}`);
    return { userId: person.userId, name: person.name, roll: person.roll, date: visit.date, batch: visit.batch as ClinicBatch, assignmentId: visit.assignmentId, sessionId: visit.sessionId, daysAgo, remindedAt: told.get(visit.assignmentId) ?? null, moreUntil: wait?.more_until ?? null, reachedAt: t?.reached_at ?? null, leftAt: t?.left_at ?? null };
  });
  return { ...none, ready: s.ready, on: s.papersAuto, items };
}

async function remindedAt(db: Db, list: readonly Missing[]): Promise<Map<string, string>> {
  const by = new Map(list.map((m) => [onceId(reminderBatch(m.visit.assignmentId), m.person.userId), m.visit.assignmentId]));
  const out = new Map<string, string>();
  for (const ids of chunk([...by.keys()])) {
    const r = (await db.from("notifications").select("id, created_at").in("id", ids)) as DayRes<{ id: string; created_at: string }[]>;
    for (const n of r.data ?? []) out.set(by.get(n.id)!, new Date(n.created_at).toISOString());
  }
  return out;
}

type Tap = { user_id: string; day: string; reached_at: string | null; left_at: string | null };
async function tapsOf(db: Db, cohortId: string, list: readonly Missing[]): Promise<Map<string, Tap>> {
  if (!list.length) return new Map();
  const r = (await db.from("clinic_day_taps").select("user_id, day, reached_at, left_at").eq("cohort_id", cohortId).in("day", [...new Set(list.map((m) => m.visit.date))])) as DayRes<Tap[]>;
  const at = (x: string | null) => (x ? new Date(x).toISOString() : null);
  return new Map((r.data ?? []).map((t) => [`${t.user_id}|${t.day}`, { ...t, reached_at: at(t.reached_at), left_at: at(t.left_at) }]));
}

/** POST /clinic/admin/opd/papers-missing */
export async function decidePapersMissing(db: Db, b: PapersMissingBody, actor: string, now: number): Promise<PapersMissingResult> {
  const a = must((await db.from("clinic_opd_assignments").select("*").eq("id", b.assignmentId).eq("state", "published").maybeSingle()) as DayRes<AssignmentRow>, null as AssignmentRow | null);
  if (!a) throw new ApiFail("not_found", "That OPD day was not found. Load again.");
  await assertSandbox([a.cohort_id]);
  await assertCohortOpen(db, a.cohort_id);
  const today = todayOf(now);
  if (a.date >= today) throw new ApiFail("bad_request", "This OPD day is not over yet.");
  let message = "Back as it was.";
  if (b.action === "undo") needDay((await db.from("clinic_paper_waits").delete().eq("assignment_id", a.id)) as DayRes<null>, null);
  else {
    const until = b.action === "more_days" ? addDays(today, b.days) : null;
    needDay((await db.from("clinic_paper_waits").upsert({ assignment_id: a.id, cohort_id: a.cohort_id, user_id: a.user_id, more_until: until, settled_at: until ? null : new Date(now).toISOString(), updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "assignment_id" })) as DayRes<null>, null);
    message = until ? `Until ${fmtDay(until)}. The student is told.` : "Done. No papers are expected for this day.";
    if (until) await notifyClinic({ userIds: [a.user_id], title: "More days for your OPD cases", text: `You can send the cases of ${fmtDay(a.date)} until ${fmtDay(until)}.`, sentBy: actor, link: "/opd?view=papers", linkLabel: "Send my cases" });
  }
  return { message, next: await papersMissing(db, a.cohort_id, true, now) };
}
