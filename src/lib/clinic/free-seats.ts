import { hoursWords } from "@/lib/times";
import "server-only";
import { z } from "zod";
import type { ClinicBatch, ClinicPlaceBoard, ClinicPlaceBody, ClinicPlacePerson } from "@/lib/app-api/contract";
import type { CancelledConfirmBody, CancelledConfirmResult, CancelledOpds, CancelledPerson, CancelledUndoResult, DaySlot, FreeSeat, FreeSeatGiveBody, FreeSeatGiveResult, FreeSeats, FreeSeatUndo, SeatChoice, SeatSuggestion, SessionSeatsBody } from "@/lib/app-api/contract-day";
import { ApiFail } from "@/lib/app-api/respond";
import { adminCohort, assertSandbox, chunk, must, myVisits, namesOf, quotaFor, requireCohort, todayOf, type Db } from "./data";
import { daySettings, needDay, softDay, type DayRes } from "./day-settings";
import { ENGINE_MODE, engineOn, withoutLogged } from "./engine/guard";
import { fmtDay, giveBackAll, rememberAll, type UserDays } from "./opd-day-memory";
import { assertCohortOpen } from "./papers/records";
import { dayStop, freeSeats } from "./place";
import { ALL_OK, boardOf, openRound, placeByHand, type SeatsOf } from "./place-by-hand";
import { opdNotice } from "./round-notice";
import { applyEdit } from "./round-plan";
import { internals, loadRounds, publishedRound, type MakeCtx } from "./rounds";
import { withDaysLock } from "./schedule-lock";
import { timesOf } from "./teams";
import { addDays, instant, isDate } from "./time";
import { batchOfKind } from "./timetable";
import type { AssignmentRow, SessionRow } from "./types";

/**
 * Free seats with suggested students, and new days after a cancelled OPD
 * (owner, 26 Dec 2026). The app suggests, he says yes: nothing here moves a day
 * by itself. Everything is worked out on the live published schedule and saved
 * through the same lock, plan and notices as every other hand change.
 *
 * SEATS: his number for that one session, else a change he made for those
 * dates in the schedule, else the batch's number (4 to begin with). They count
 * here only: the planner keeps its own seats.
 */
export const SUGGEST_UNTIL = "21:00";
const SHOWN = 10;
const NO_SCHEDULE = "There is no published OPD schedule in this batch yet.";

const uuid = z.string().uuid();
const slot = { date: z.string().refine(isDate, "date"), batch: z.enum(["morning", "evening"]) };
const users = z.array(uuid).min(1).max(12).refine((l) => new Set(l).size === l.length, "twice");
const instead = z.record(uuid, z.string().refine(isDate, "date"));
export const giveSchema = z.object({ cohortId: uuid, ...slot, userIds: users, instead: instead.optional() }).strict();
export const seatUndoSchema = z.object({ cohortId: uuid, undo: z.array(z.union([z.object({ action: z.literal("off"), userIds: users, date: slot.date }).strict(), z.object({ action: z.literal("add"), userIds: users, ...slot, instead }).strict()])).min(1).max(13) }).strict();
export const sessionSeatsSchema = z.object({ cohortId: uuid, ...slot, seats: z.number().int().min(1).max(12).nullable() }).strict();
export const confirmSchema = z.object({ cohortId: uuid, sessionId: uuid, picks: z.array(z.object({ userId: uuid, ...slot }).strict()).min(1).max(40).refine((l) => new Set(l.map((p) => p.userId)).size === l.length, "twice") }).strict();
export const cancelUndoSchema = z.object({ cohortId: uuid, undoId: uuid }).strict();

const keyOf = (s: DaySlot) => `${s.date}|${s.batch}`;
const names = (l: readonly (string | null | undefined)[]) => {
  const n = l.map((x) => x?.trim() || "A student");
  return n.length < 2 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} and ${n.at(-1)}`;
};

/* ------------------------------------------------------------- the board */

type Board = { ctx: MakeCtx; board: ClinicPlaceBoard; own: Set<string>; seatsOf: SeatsOf };

/** Seats of each session by his rules above. */
async function seatRules(db: Db, cohortId: string, changes: readonly { from: string; to: string; morning?: number | null; evening?: number | null }[]): Promise<{ seatsOf: SeatsOf; own: Set<string> }> {
  const [s, rows] = await Promise.all([daySettings(db, cohortId), db.from("clinic_opd_day_info").select("*").eq("cohort_id", cohortId).not("seats", "is", null) as PromiseLike<DayRes<(DaySlot & { seats: number })[]>>]);
  const one = new Map((softDay(rows, []) ?? []).map((r) => [keyOf(r), r.seats]));
  const changed = (date: string, b: ClinicBatch) => changes.some((c) => date >= c.from && date <= c.to && c[b] !== null && c[b] !== undefined);
  return { own: new Set(one.keys()), seatsOf: (date, batch, planned) => one.get(`${date}|${batch}`) ?? (changed(date, batch) ? planned : s.seats) };
}

async function openBoard(db: Db, cohortId: string, now: number): Promise<Board | { blocked: string }> {
  if (await engineOn(db, cohortId)) return { blocked: ENGINE_MODE };
  const r = publishedRound((await loadRounds(db, cohortId)) ?? []);
  if (!r?.plan) return { blocked: NO_SCHEDULE };
  const { seatsOf, own } = await seatRules(db, cohortId, r.params?.seatChanges ?? []);
  const ctx = await openRound(db, r.id, now, seatsOf);
  return { ctx, own, seatsOf, board: await boardOf(db, ctx, now) };
}

/** The open sessions and students, with his seats. For ./partner-asks.ts. */
export const seatBoard = openBoard;

/** One hand change on the live schedule, with his seats. */
export async function placeOn(db: Db, cohortId: string, body: ClinicPlaceBody, actor: string, now: number): Promise<{ told: string; undo: ClinicPlaceBody[] }> {
  const r = publishedRound((await loadRounds(db, cohortId)) ?? []);
  if (!r?.plan) throw new ApiFail("conflict", NO_SCHEDULE);
  const { seatsOf } = await seatRules(db, cohortId, r.params?.seatChanges ?? []);
  return placeByHand(db, r.id, body, actor, now, seatsOf);
}

/** Students the app never suggests: paused, blocked or with OPD on hold. */
async function onHold(db: Db, cohortId: string, ids: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (const part of chunk(ids)) for (const p of must((await db.from("profiles").select("id, status").in("id", part)) as DayRes<{ id: string; status: string | null }[]>, [])) if (p.status === "blocked" || p.status === "paused") out.add(p.id);
  const opd = (await db.from("clinic_opd_students").select("user_id, status").eq("cohort_id", cohortId)) as DayRes<{ user_id: string; status: string | null }[]>;
  for (const r of opd.data ?? []) if (r.status && r.status !== "active") out.add(r.user_id);
  return out;
}

/* ------------------------------------------------------------ free seats */

/** Seats somebody left: a day moved, taken off, or the student ended (./student-left.ts). */
async function freedSeats(db: Db, cohortId: string, from: string): Promise<Set<string>> {
  const r = (await db.from("clinic_opd_events").select("from_date, from_batch").eq("cohort_id", cohortId).in("action", ["moved", "removed", "extra_removed", "seat_freed"]).gte("from_date", from).limit(1000)) as DayRes<{ from_date: string; from_batch: ClinicBatch | null }[]>;
  return new Set((r.data ?? []).filter((e) => e.from_batch).map((e) => `${e.from_date}|${e.from_batch}`));
}

type Need = { person: ClinicPlacePerson; done: number; total: number; owed: boolean; missed: boolean };

/** Everyone who still needs OPD days: missed or lost a day first, then the fewest cases, then the longest wait. */
function whoNeeds(x: Board, held: ReadonlySet<string>, today: string): Need[] {
  const lost = new Set((x.ctx.round.plan!.needsDay ?? []).map((n) => n.userId));
  const list: Need[] = [];
  for (const person of x.board.people) {
    if (!person.onList || held.has(person.userId)) continue;
    const visits = myVisits(x.ctx.b, person.userId, today);
    const q = quotaFor(x.ctx.b, person.userId, visits);
    const total = q.total || x.ctx.input.caseTarget;
    const ahead = person.days.filter((d) => d.date >= today).length;
    const missed = visits.some((v) => v.state === "absent");
    const behind = q.done + ahead * x.ctx.input.casesPerVisit < total;
    if (behind || lost.has(person.userId)) list.push({ person, done: q.done, total, missed, owed: lost.has(person.userId) || missed });
  }
  const next = (n: Need) => nextDay(n.person, today) ?? "0";
  return list.sort((a, b) => Number(b.owed) - Number(a.owed) || a.done / Math.max(1, a.total) - b.done / Math.max(1, b.total) || Number(next(b) === "0") - Number(next(a) === "0") || next(b).localeCompare(next(a)) || (a.person.name ?? "").localeCompare(b.person.name ?? "") || a.person.userId.localeCompare(b.person.userId));
}
const nextDay = (p: ClinicPlacePerson, today: string): string | null => p.days.find((d) => d.date >= today)?.date ?? null;
const otherTime = (p: ClinicPlacePerson, batch: ClinicBatch) => (p.timePref === "morning" || p.timePref === "evening") && p.timePref !== batch;

function suggest(x: Board, s: DaySlot, need: readonly Need[], today: string): SeatSuggestion[] {
  const by = new Map(x.board.people.map((p) => [p.userId, p]));
  const can = need.filter((n) => !dayStop(n.person, s.date));
  // Who asked for the other time of day comes after everyone who did not.
  return [...can.filter((n) => !otherTime(n.person, s.batch)), ...can.filter((n) => otherTime(n.person, s.batch))].slice(0, SHOWN).map((n) => {
    const next = nextDay(n.person, today);
    const why = [n.missed ? "Missed an OPD." : n.owed ? "Lost an OPD day." : "", `${n.done} of ${n.total} cases.`, next ? `Next OPD ${fmtDay(next)}.` : "No OPD day ahead.", otherTime(n.person, s.batch) ? `Asked for the ${n.person.timePref}.` : ""];
    const p = n.person;
    return { userId: p.userId, name: p.name, roll: p.roll, why: why.filter(Boolean).join(" "), cases: { done: n.done, total: n.total }, nextDay: next, owed: n.owed, partners: p.partners.map((u) => by.get(u)?.name?.trim() || "A student") };
  });
}

/** GET /clinic/admin/opd/free-seats */
export async function listFreeSeats(db: Db, cohort: string | null, canWrite: boolean, days: number, now: number): Promise<FreeSeats> {
  const { cohortId } = await adminCohort(db, cohort);
  if (!cohortId) return { v: 1, cohortId: null, canWrite, blocked: null, items: [] };
  const x = await openBoard(db, cohortId, now);
  if ("blocked" in x) return { v: 1, cohortId, canWrite, blocked: x.blocked, items: [] };
  const today = todayOf(now);
  const [freed, held] = await Promise.all([freedSeats(db, cohortId, today), onHold(db, cohortId, x.board.people.map((p) => p.userId))]);
  const need = whoNeeds(x, held, today);
  const by = new Map(x.board.people.map((p) => [p.userId, p]));
  const items: FreeSeat[] = [];
  for (const s of x.board.sessions) {
    const free = freeSeats(s, Infinity);
    if (!free || s.date > addDays(today, days)) continue;
    const until = instant(addDays(s.date, -1), SUGGEST_UNTIL);
    items.push({
      date: s.date,
      batch: s.batch,
      seats: s.seats,
      ownSeats: x.own.has(keyOf(s)),
      free,
      people: s.people.map((p) => ({ userId: p.userId, name: p.name, roll: by.get(p.userId)?.roll ?? null })),
      freed: freed.has(keyOf(s)),
      suggestUntil: new Date(until).toISOString(),
      suggestions: now < until ? suggest(x, s, need, today) : [],
    });
  }
  return { v: 1, cohortId, canWrite, blocked: null, items: items.sort((a, b) => Number(b.freed) - Number(a.freed) || a.date.localeCompare(b.date)) };
}

/** Writes name their batch, keep to the test batch in test mode, and never touch an ended one. */
async function writeCohort(db: Db, id: string): Promise<string> {
  const cohortId = await requireCohort(db, id);
  await assertSandbox([cohortId]);
  await assertCohortOpen(db, cohortId);
  return cohortId;
}
const asUndo = (list: readonly ClinicPlaceBody[]): FreeSeatUndo[] => list.map((u) => (u.action === "off" ? { action: "off", userIds: u.userIds, date: u.date } : { action: "add", userIds: u.userIds, date: u.date, batch: u.batch, instead: u.instead ?? {} }));

/** POST /clinic/admin/opd/free-seats/give. The lock and the seat count let one seat go only once. */
export async function giveFreeSeat(db: Db, b: FreeSeatGiveBody, actor: string, now: number): Promise<FreeSeatGiveResult> {
  const cohortId = await writeCohort(db, b.cohortId);
  const { told, undo } = await placeOn(db, cohortId, { action: "add", userIds: b.userIds, date: b.date, batch: b.batch, ...(b.instead ? { instead: b.instead } : {}), ok: [...ALL_OK] }, actor, now);
  return { message: told, undo: asUndo(undo), next: await listFreeSeats(db, cohortId, true, 14, now) };
}

export async function undoFreeSeat(db: Db, b: { cohortId: string; undo: FreeSeatUndo[] }, actor: string, now: number): Promise<FreeSeats> {
  const cohortId = await writeCohort(db, b.cohortId);
  for (const u of b.undo) await placeOn(db, cohortId, u.action === "off" ? u : { ...u, ok: [...ALL_OK] }, actor, now);
  return listFreeSeats(db, cohortId, true, 14, now);
}

/** PUT /clinic/admin/opd/free-seats/seats */
export async function setSessionSeats(db: Db, b: SessionSeatsBody, actor: string, now: number): Promise<FreeSeats> {
  const cohortId = await writeCohort(db, b.cohortId);
  if (b.date < todayOf(now)) throw new ApiFail("bad_request", "That day is over.", { fields: ["date"] });
  needDay((await db.from("clinic_opd_day_info").upsert({ cohort_id: cohortId, date: b.date, batch: b.batch, seats: b.seats, updated_by: actor, updated_at: new Date(now).toISOString() }, { onConflict: "cohort_id,date,batch" })) as DayRes<null>, null);
  return listFreeSeats(db, cohortId, true, 14, now);
}

/* --------------------------------------------------------- cancelled OPD */

/** A cancelled OPD is shown for this many days, while it still holds students. */
const LOOK_BACK = 14;
type Cancelled = { session: SessionRow; slot: DaySlot; days: AssignmentRow[] };

/** Cancelled OPDs that still hold students with nothing sent for that day. */
async function cancelledWith(db: Db, cohortId: string, now: number): Promise<Cancelled[]> {
  const rows = must((await db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", addDays(todayOf(now), -LOOK_BACK)).order("date")) as DayRes<SessionRow[]>, []).filter((s) => batchOfKind(s.kind));
  const at = (s: SessionRow): DaySlot => ({ date: s.date, batch: batchOfKind(s.kind)! });
  const on = new Set(rows.filter((s) => s.status === "scheduled").map((s) => keyOf(at(s))));
  const gone = rows.filter((s) => s.status === "cancelled" && !on.has(keyOf(at(s)))).filter((s, i, l) => l.findIndex((x) => keyOf(at(x)) === keyOf(at(s))) === i);
  if (!gone.length) return [];
  const days = must((await db.from("clinic_opd_assignments").select("*").eq("cohort_id", cohortId).eq("state", "published").in("date", [...new Set(gone.map((s) => s.date))])) as DayRes<AssignmentRow[]>, []);
  const free = new Set(await withoutLogged(db, days.map((d) => d.id)));
  return gone.map((session) => ({ session, slot: at(session), days: days.filter((d) => free.has(d.id) && keyOf(d) === keyOf(at(session))) })).filter((c) => c.days.length);
}

/**
 * A new day for each student of a cancelled OPD. Travel partners get the same day when one fits them
 * all. The nearest later day at their own time of day first, then an earlier one, then the other time
 * of day (said). Each seat is suggested once. Pure.
 */
export function newDays(b: ClinicPlaceBoard, gone: DaySlot, userIds: readonly string[], today: string): Map<string, { suggest: SeatChoice | null; others: SeatChoice[] }> {
  const by = new Map(b.people.map((p) => [p.userId, p]));
  const left = new Map(b.sessions.map((s) => [keyOf(s), freeSeats(s, Infinity)]));
  const open = b.sessions.filter((s) => s.date > today && keyOf(s) !== keyOf(gone));
  const can = (u: string, s: DaySlot) => Boolean(by.get(u)) && !dayStop(by.get(u)!, s.date);
  /** Never the other time of day for someone who asked for one. */
  const turned = (u: string, s: DaySlot) => s.batch !== gone.batch && by.get(u)?.timePref !== "either" && by.get(u)?.timePref !== s.batch;
  const order = (us: readonly string[], n: number) =>
    open
      .filter((s) => left.get(keyOf(s))! >= n && us.every((u) => can(u, s)))
      .sort((x, y) => Number(us.some((u) => turned(u, x))) - Number(us.some((u) => turned(u, y))) || Number(x.date < gone.date) - Number(y.date < gone.date) || Number(x.batch !== gone.batch) - Number(y.batch !== gone.batch) || x.date.localeCompare(y.date));
  const choice = (u: string, s: DaySlot): SeatChoice => ({ date: s.date, batch: s.batch, free: left.get(keyOf(s))!, ...(turned(u, s) ? { otherTime: true as const } : {}) });

  const groups: string[][] = [];
  for (const u of userIds) if (!groups.some((g) => g.includes(u))) groups.push([u, ...(by.get(u)?.partners ?? []).filter((m) => userIds.includes(m))]);
  const got = new Map<string, SeatChoice>();
  for (const g of groups.sort((x, y) => y.length - x.length)) {
    const one = order(g, g.length)[0];
    for (const u of g) {
      const s = one ?? order([u], 1)[0];
      if (s) got.set(u, choice(u, s));
    }
    for (const u of g) if (got.has(u)) left.set(keyOf(got.get(u)!), left.get(keyOf(got.get(u)!))! - 1);
  }
  return new Map(userIds.map((u) => [u, { suggest: got.get(u) ?? null, others: order([u], 1).map((s) => choice(u, s)).filter((s) => !got.get(u) || keyOf(s) !== keyOf(got.get(u)!)).slice(0, 6) }]));
}

/** GET /clinic/admin/opd/cancelled */
export async function listCancelled(db: Db, cohort: string | null, canWrite: boolean, now: number): Promise<CancelledOpds> {
  const { cohortId } = await adminCohort(db, cohort);
  const list = cohortId ? await cancelledWith(db, cohortId, now) : [];
  if (!cohortId || !list.length) return { v: 1, cohortId, canWrite, blocked: null, items: [] };
  const x = await openBoard(db, cohortId, now);
  const blocked = "blocked" in x ? x.blocked : null;
  const board = "blocked" in x ? null : x.board;
  const by = new Map((board?.people ?? []).map((p) => [p.userId, p]));
  const people = board ? by : new Map((await namesFor(db, list.flatMap((c) => c.days.map((d) => d.user_id)))).map((p) => [p.userId, p]));
  const items = list.map((c) => {
    const ids = c.days.map((d) => d.user_id).filter((u) => people.has(u));
    const days = board ? newDays(board, c.slot, ids, todayOf(now)) : null;
    const rows: CancelledPerson[] = ids.map((u) => {
      const p = people.get(u)!;
      const d = days?.get(u) ?? { suggest: null, others: [] };
      return { userId: u, name: p.name, roll: p.roll, ...d, partners: (by.get(u)?.partners ?? []).filter((m) => ids.includes(m)).map((m) => by.get(m)?.name?.trim() || "A student"), why: d.suggest || blocked ? null : "No free day that fits. Open an extra day or give one later." };
    });
    return { ...c.slot, sessionId: c.session.id, title: c.session.title, people: rows.sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")) };
  });
  return { v: 1, cohortId, canWrite, blocked, items: items.filter((i) => i.people.length) };
}

async function namesFor(db: Db, ids: readonly string[]): Promise<{ userId: string; name: string | null; roll: string | null }[]> {
  return [...(await namesOf(db, ids))].map(([userId, n]) => ({ userId, ...n }));
}

const UNDO = "cancelled_days";
const TAKEN = "That day was just taken. Nothing was changed. Load again and look at the days.";

/** POST /clinic/admin/opd/cancelled/confirm. All of them move, or nobody does. */
export async function confirmCancelled(db: Db, b: CancelledConfirmBody, actor: string, now: number): Promise<CancelledConfirmResult> {
  const cohortId = await writeCohort(db, b.cohortId);
  const undoId = crypto.randomUUID();
  const { from, times } = await withDaysLock(db, cohortId, async () => {
    const c = (await cancelledWith(db, cohortId, now)).find((x) => x.session.id === b.sessionId);
    if (!c) throw new ApiFail("conflict", "Nobody waits for a new day on this OPD any more. Load again.");
    const x = await openBoard(db, cohortId, now);
    if ("blocked" in x) throw new ApiFail("conflict", x.blocked);
    const mem = await rememberAll(db, cohortId, b.picks.map((p) => p.userId), () => moveAll(db, x, c, b.picks, actor, now), now);
    const at = new Date(now).toISOString();
    const quiet = { cohort_id: cohortId, auto: false, actor, notified_at: at, emailed_at: at, email_key: "none" };
    const kept = await db.from("clinic_opd_events").insert([
      { ...quiet, id: crypto.randomUUID(), user_id: null, entity: "cohort", entity_id: undoId, action: UNDO, reason: null, facts: { days: mem } },
      ...b.picks.map((p) => ({ ...quiet, id: crypto.randomUUID(), user_id: p.userId, entity: "assignment", entity_id: null, action: "moved", from_date: c.slot.date, from_batch: c.slot.batch, to_date: p.date, to_batch: p.batch, reason: "The OPD was cancelled.", facts: {} })),
    ]);
    if (kept.error) {
      await giveBackAll(db, cohortId, mem, now);
      throw new ApiFail("server_error", "The days could not be saved. Nothing was changed. Try again.");
    }
    return { from: c.slot, times: timesOf(x.ctx.b.settings) };
  });
  for (const p of b.picks) {
    const t = times[p.batch];
    await opdNotice({ userId: p.userId, title: "Your new OPD day", text: `The OPD on ${fmtDay(from.date)} was cancelled. You now come on ${fmtDay(p.date)}, ${hoursWords(t.start, t.end)}.`, sentBy: actor, key: `opd-cancelled:${undoId}:${p.userId}` });
  }
  const n = b.picks.length;
  return { message: `${n} ${n === 1 ? "student has a new day and is" : "students have a new day and are"} told.`, moved: b.picks.map((p) => ({ userId: p.userId, date: p.date, batch: p.batch })), undoId, next: await listCancelled(db, cohortId, true, now) };
}

/** Checks every pick first, then: the new days, their sessions, the plan, and last the old days go. */
async function moveAll(db: Db, x: Board, c: Cancelled, picks: CancelledConfirmBody["picks"], actor: string, now: number): Promise<void> {
  const { ctx, board } = x;
  const person = (u: string) => board.people.find((p) => p.userId === u);
  const old = new Map(c.days.map((d) => [d.user_id, d]));
  const room = new Map(board.sessions.map((s) => [keyOf(s), freeSeats(s, Infinity)]));
  let plan = ctx.round.plan!;
  const fresh: Record<string, unknown>[] = [];
  for (const p of picks) {
    const me = person(p.userId);
    const was = old.get(p.userId);
    if (!me || !was) throw new ApiFail("conflict", "One of these students does not wait for a new day any more. Load again.");
    const stop = dayStop(me, p.date);
    if (stop) throw new ApiFail("conflict", `${names([me.name])}: ${stop.charAt(0).toLowerCase()}${stop.slice(1)}. Nothing was changed.`);
    const free = room.get(keyOf(p)) ?? 0;
    if (free < 1) throw new ApiFail("conflict", TAKEN);
    room.set(keyOf(p), free - 1);
    let teamId = (was as { team_id?: string | null }).team_id ?? null;
    if (was.kind !== "extra" && plan.visits.some((v) => v.userId === p.userId && v.date === was.date)) {
      const next = applyEdit(plan, ctx.input, { action: "visit", userId: p.userId, fromDate: was.date, toDate: p.date, toBatch: p.batch });
      if (next === plan) throw new ApiFail("conflict", TAKEN);
      plan = next;
      const key = plan.visits.find((v) => v.userId === p.userId && v.date === p.date)?.teamKey;
      teamId = plan.teams.find((t) => t.key === key)?.teamId ?? teamId;
    }
    fresh.push({ id: crypto.randomUUID(), cohort_id: was.cohort_id, user_id: p.userId, date: p.date, batch: p.batch, state: "published", source: "moved", kind: was.kind ?? "regular", ...(was.extra_id ? { extra_id: was.extra_id } : {}), published_at: new Date(now).toISOString(), created_by: actor, round_id: ctx.round.id, team_id: teamId });
  }
  const made = (await db.from("clinic_opd_assignments").insert(fresh)) as DayRes<null>;
  if (made.error?.code === "23505") throw new ApiFail("conflict", TAKEN);
  must(made, null);
  await internals.syncOpdSessions(db, ctx.round.cohort_id, picks, timesOf(ctx.b.settings), actor);
  if (plan !== ctx.round.plan) await internals.savePlan(db, ctx.round, plan, now);
  const ids = picks.map((p) => old.get(p.userId)!.id);
  const go = await withoutLogged(db, ids);
  if (go.length !== ids.length) throw new ApiFail("conflict", "Cases were sent for that day in the meantime. Nothing was changed. Load again.");
  must(await db.from("clinic_opd_assignments").delete().in("id", go).eq("state", "published"), null);
}

/** POST /clinic/admin/opd/cancelled/undo */
export async function undoCancelled(db: Db, b: { cohortId: string; undoId: string }, actor: string, now: number): Promise<CancelledUndoResult> {
  const cohortId = await writeCohort(db, b.cohortId);
  const days = await withDaysLock(db, cohortId, async () => {
    const r = must((await db.from("clinic_opd_events").select("*").eq("cohort_id", cohortId).eq("entity_id", b.undoId).eq("action", UNDO).maybeSingle()) as DayRes<{ id: string; facts: { days: UserDays[] } }>, null as { id: string; facts: { days: UserDays[] } } | null);
    if (!r) throw new ApiFail("conflict", "This was already taken back.");
    await giveBackAll(db, cohortId, r.facts.days, now);
    must(await db.from("clinic_opd_events").delete().eq("id", r.id), null);
    return r.facts.days;
  });
  for (const d of days) {
    const back = d.mem.removed.map((x) => fmtDay(x.date));
    await opdNotice({ userId: d.userId, title: "Your new OPD day was taken back", text: `The OPD on ${back.join(" and ")} is still cancelled. You get a new day soon.`, sentBy: actor, key: `opd-cancelled-back:${b.undoId}:${d.userId}` });
  }
  return { message: "Taken back. The students wait for a new day again.", next: await listCancelled(db, cohortId, true, now) };
}

