import "server-only";
import { z } from "zod";
import type { ClinicAdminDayReachedBody, ClinicAdminDayTaps, ClinicAdminDayUndoBody, ClinicAdminDayUndoResult, ClinicBatch, ClinicDayPartner, ClinicDayQuestion, ClinicLeftWhenBody, ClinicOpdDayAnswer, ClinicOpdDayLife, ClinicOpdDayTapBody } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { assertSandbox, fetchAll, loadSettings, must, namesOf, type Db } from "./data";
import { readPairs } from "./engine/pairs";
import { daysOffCovers, type DaysOffRow } from "./leave";
import { assertCohortOpen } from "./papers/records";
import { clockWords, timesOf } from "./teams";
import { numbersFor } from "./team-updates";
import { addDays, hhmm, instant, isDate, localDate, localTime, TIME_RE } from "./time";
import { batchOfKind } from "./timetable";
import { tellAdminsOf } from "./travel";
import { partnersOn } from "./travel-partners";
import { notifyClinic } from "@/lib/notify/clinic";
import type { AssignmentRow, LeaveRow, SessionRow } from "./types";

/**
 * The OPD day as the student tells it: I have reached, I have left, running
 * late, and "When did you leave?" in the evening (table clinic_day_taps,
 * 2026_12_26_day_life.sql; one row per student and day).
 *
 * INFORMATION ONLY. Nothing here is attendance: this file writes that one
 * table and nothing else, and nothing that counts reads it
 * (day-life.test.ts holds both). An OPD day counts by accepted papers.
 *
 *   - only the student's own published OPD day, and only tapped on that day;
 *   - every tap carries its own id, so the phone may send it again after a
 *     lost answer, and an old copy never brings back what was taken back;
 *   - the student takes a tap back within 30 minutes of the moment the server
 *     got it (never the phone's own clock); after that only the admin can.
 */

export const DAY_NOT_READY = "This is not switched on yet. It starts once the OPD day database update is run.";
/** An admin's mark must say that an admin made it, so it waits for its own database step. */
export const MARK_NOT_READY = "Not switched on yet. It starts once the database update for it is run. The student can still tap it in the app.";
export const UNDO_MIN = 30;
/** Running late that arrives later than this helps nobody. */
const LATE_FRESH_MS = 10 * 60_000;
/** A tap made without internet is taken until noon of the next day. */
const ARRIVE_UNTIL = "12:00";
const ASK_FROM = "20:30";
const MIN = 60_000;
const KEYS = 40;

const base = { date: z.string().refine(isDate, "date"), clientId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/), tappedAt: z.string().datetime({ offset: true }).optional() };
const what = z.enum(["reached", "left", "late"]);
export const dayTapSchema = z.discriminatedUnion("action", [
  z.object({ ...base, action: z.enum(["reached", "left"]) }),
  z.object({ ...base, action: z.literal("late"), minutes: z.union([z.literal(10), z.literal(20), z.literal(30)]) }),
  z.object({ ...base, action: z.literal("undo"), what }),
]);
export const leftWhenSchema = z.union([z.object({ ...base, leftAt: z.string().regex(TIME_RE) }).strict(), z.object({ ...base, notThere: z.literal(true) }).strict()]);
export const adminDayUndoSchema = z.object({ cohortId: z.string().uuid(), userId: z.string().uuid(), date: base.date, what });
export const adminDayReachedSchema = adminDayUndoSchema.omit({ what: true });

type Row = {
  cohort_id: string; user_id: string; day: string;
  reached_at: string | null; reached_got: string | null;
  left_at: string | null; left_got: string | null; left_later: boolean; not_there: boolean;
  late_minutes: 10 | 20 | 30 | null; late_until: string | null; late_at: string | null; late_got: string | null;
  keys: string[]; rev: number;
  /** Who said it for the student, and for which reached time (2027_01_02_day_reached_by_admin.sql). Another time means it is old. */
  reached_mark?: { by: string; at: string } | null;
};
type Patch = Partial<Omit<Row, "cohort_id" | "user_id" | "day" | "keys" | "rev">>;
type Held = { user_id: string; held_reason: string | null; held_time: string | null; held_at: string | null };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

/** The rows, or null before the database step. */
const soft = <T>(r: Res<T>, none: T): T | null => (r.error && tableMissing(r.error) ? null : must(r, none));
const iso = (ms: number) => new Date(ms).toISOString();
const same = (a: string) => iso(Date.parse(a));

/* ------------------------------------------------------------- reading */

type Place = { a: AssignmentRow; session: SessionRow | null; start: string; end: string };

/** My published OPD day on this date. Null when there is none. */
async function placeOf(db: Db, userId: string, date: string): Promise<Place | null> {
  const [days, member] = await Promise.all([
    db.from("clinic_opd_assignments").select("*").eq("user_id", userId).eq("date", date).eq("state", "published"),
    db.from("cohort_members").select("cohort_id").eq("user_id", userId),
  ]);
  const mine = new Set(must(member as Res<{ cohort_id: string }[]>, []).map((m) => m.cohort_id));
  const a = must(days as Res<AssignmentRow[]>, []).filter((x) => mine.has(x.cohort_id)).sort((x, y) => x.cohort_id.localeCompare(y.cohort_id))[0];
  if (!a) return null;
  const list = must((await db.from("clinic_sessions").select("*").contains("cohort_ids", [a.cohort_id]).eq("date", date)) as Res<SessionRow[]>, []).filter((s) => batchOfKind(s.kind) === a.batch);
  const session = list.find((s) => s.status === "scheduled") ?? list[0] ?? null;
  const t = timesOf(await loadSettings(db, a.cohort_id))[a.batch];
  return { a, session, start: session ? hhmm(session.start_time) : t.start, end: session ? hhmm(session.end_time) : t.end };
}

const readRow = async (db: Db, cohortId: string, userId: string, day: string): Promise<Row | null> =>
  must((await db.from("clinic_day_taps").select("*").eq("cohort_id", cohortId).eq("user_id", userId).eq("day", day).maybeSingle()) as Res<Row>, null as Row | null);

/** Everyone's taps of a day, or null before the database step. */
async function tapsOf(db: Db, cohortIds: readonly string[], day: string, userIds?: readonly string[]): Promise<Row[] | null> {
  const q = db.from("clinic_day_taps").select("*").in("cohort_id", [...cohortIds]).eq("day", day);
  return soft((await (userIds ? q.in("user_id", [...userIds]) : q)) as Res<Row[]>, []);
}

/** What everyone said on the days of a batch, by `user|day`, for lists. Empty before the database step, and when it cannot be read. */
export async function tapsBetween(db: Db, cohortId: string, from: string, to: string): Promise<Map<string, ClinicAdminDayTaps>> {
  try {
    const rows = await fetchAll<Row>(() => db.from("clinic_day_taps").select("*").eq("cohort_id", cohortId).gte("day", from).lte("day", to).order("day").order("user_id"));
    return new Map(rows.map((r) => [`${r.user_id}|${r.day}`, adminTaps(r, undefined)]));
  } catch {
    return new Map();
  }
}

/** "I am held up" from older app versions (travel.ts): the same news. Quiet when unreadable. */
async function heldOf(db: Db, cohortIds: readonly string[], day: string): Promise<Map<string, Held>> {
  const r = (await db.from("clinic_travel").select("user_id, held_reason, held_time, held_at").in("cohort_id", [...cohortIds]).eq("day", day).not("held_at", "is", null)) as Res<Held[]>;
  return new Map((r.error ? [] : (r.data ?? [])).map((h) => [h.user_id, h]));
}

/** The newest "I am late", from either place. Nothing once they reached or said they did not go. */
function lateOf(row: Row | null, held: Held | undefined): (NonNullable<ClinicAdminDayTaps["late"]> & { got: string | null }) | null {
  if (row?.reached_at || row?.not_there) return null;
  const own = row?.late_at && row.late_until && row.late_got ? { minutes: row.late_minutes, newTime: localTime(Date.parse(row.late_until)), reason: null, at: same(row.late_at), got: row.late_got } : null;
  const old = held?.held_at && held.held_time ? { minutes: null, newTime: hhmm(held.held_time), reason: held.held_reason, at: same(held.held_at), got: null } : null;
  return own && old ? (Date.parse(old.at) > Date.parse(own.at) ? old : own) : (own ?? old);
}

function adminTaps(row: Row | null, held: Held | undefined): ClinicAdminDayTaps {
  const late = lateOf(row, held);
  return {
    reached: row?.reached_at && row.reached_got ? { at: same(row.reached_at), arrivedAt: same(row.reached_got), ...(row.reached_mark?.at === same(row.reached_at) ? { byAdmin: true as const } : {}) } : null,
    left: row?.left_at && row.left_got ? { at: same(row.left_at), arrivedAt: same(row.left_got), later: row.left_later } : null,
    notThere: Boolean(row?.not_there),
    late: late ? { minutes: late.minutes, newTime: late.newTime, reason: late.reason, at: late.at } : null,
  };
}

/** Who travels with me and comes on this same day and time: names, reached and late, and a number only by the sharing rule. */
async function partnersOf(db: Db, userId: string, p: Place): Promise<ClinicDayPartner[]> {
  const { cohort_id: cohortId, date, batch } = p.a;
  const pairs = await readPairs(db, cohortId);
  const group = pairs.get(userId);
  const linked = group ? [...pairs].filter(([u, g]) => g === group && u !== userId).map(([u]) => u) : [];
  if (!linked.length) return [];
  const ids = must((await db.from("clinic_opd_assignments").select("user_id").eq("cohort_id", cohortId).eq("date", date).eq("batch", batch).eq("state", "published").in("user_id", linked)) as Res<{ user_id: string }[]>, []).map((x) => x.user_id);
  if (!ids.length) return [];
  const [names, taps, held, phones] = await Promise.all([namesOf(db, ids), tapsOf(db, [cohortId], date, ids), heldOf(db, [cohortId], date), numbersFor(db, userId, cohortId, ids).catch(() => new Map<string, string>())]);
  return ids
    .flatMap((u): ClinicDayPartner[] => {
      const name = names.get(u)?.name;
      if (!name) return [];
      const t = adminTaps(taps?.find((r) => r.user_id === u) ?? null, held.get(u));
      return [{ name, reachedAt: t.reached?.at ?? null, late: t.late ? { newTime: t.late.newTime, at: t.late.at } : null, phone: phones.get(u) ?? null }];
    })
    .sort((x, y) => x.name.localeCompare(y.name));
}

/** Approved leave for this OPD, or approved days off around it. */
async function onLeave(db: Db, userId: string, p: Place): Promise<boolean> {
  const [leaves, off] = await Promise.all([
    db.from("clinic_leave_requests").select("*").eq("user_id", userId).eq("status", "approved"),
    db.from("clinic_opd_away_ranges").select("id, user_id, from_date, to_date").eq("cohort_id", p.a.cohort_id).eq("user_id", userId).eq("status", "approved"),
  ]);
  if (must(leaves as Res<LeaveRow[]>, []).some((l) => l.kind === "leave" && p.session && l.session_ids.includes(p.session.id))) return true;
  return daysOffCovers((off as Res<DaysOffRow[]>).data ?? [], userId, p.a.date);
}

const endMs = (p: Place) => instant(p.a.date, p.end);
/** Asked in the evening: from 8:30 pm, or 30 minutes after the end when that is later. */
const askFrom = (p: Place) => Math.max(instant(p.a.date, ASK_FROM), endMs(p) + 30 * MIN);
const midnight = (date: string) => instant(addDays(date, 1), "00:00");
/** They cannot have left before they reached, or before it began. */
const earliestLeft = (p: Place, row: Row | null) => (row?.reached_at ? Date.parse(row.reached_at) : instant(p.a.date, p.start));

async function questionOf(db: Db, userId: string, p: Place, row: Row | null, now: number): Promise<ClinicDayQuestion | null> {
  if (now < askFrom(p) || now >= midnight(p.a.date) || p.session?.status === "cancelled" || (row?.left_at && !row.left_later)) return null;
  if (await onLeave(db, userId, p)) return null;
  const times = [-60, -30, 0, 15].map((m) => endMs(p) + m * MIN).filter((t) => t >= earliestLeft(p, row) && t <= now && localDate(t) === p.a.date);
  const answered = Boolean(row?.not_there || row?.left_at);
  return {
    key: "left_when",
    text: "When did you leave?",
    until: iso(midnight(p.a.date)),
    choices: times.map((t) => ({ time: localTime(t), label: clockWords(localTime(t)) })),
    canSayNotThere: !row?.reached_at,
    answer: answered ? { leftAt: row!.left_at ? localTime(Date.parse(row!.left_at)) : null, notThere: row!.not_there } : null,
  };
}

const undoUntil = (got: string | null, now: number): string | null => {
  const until = got ? Date.parse(got) + UNDO_MIN * MIN : 0;
  return until > now ? iso(until) : null;
};

/** GET: my OPD day (today's, or the date asked for by a tap that came late). */
export async function getOpdDay(db: Db, userId: string, now: number, date = localDate(now)): Promise<ClinicOpdDayAnswer> {
  const today = localDate(now);
  const p = await placeOf(db, userId, date);
  const rows = await tapsOf(db, p ? [p.a.cohort_id] : [], date, [userId]);
  const ready = rows !== null;
  if (!p) return { v: 1, ready, today, day: null };
  const row = rows?.[0] ?? null;
  const [partners, held, question] = await Promise.all([partnersOf(db, userId, p).catch(() => []), heldOf(db, [p.a.cohort_id], date), ready ? questionOf(db, userId, p, row, now) : null]);
  const t = adminTaps(row, held.get(userId));
  const late = lateOf(row, held.get(userId));
  const day: ClinicOpdDayLife = {
    date,
    batch: p.a.batch,
    start: p.start,
    end: p.end,
    sessionId: p.session?.id ?? null,
    cancelled: p.session?.status === "cancelled",
    reached: t.reached ? { at: t.reached.at, arrivedAt: t.reached.arrivedAt, undoUntil: undoUntil(row!.reached_got, now) } : null,
    left: t.left ? { ...t.left, undoUntil: undoUntil(row!.left_got, now) } : null,
    notThere: t.notThere,
    late: late ? { minutes: late.minutes, newTime: late.newTime, at: late.at, undoUntil: undoUntil(late.got, now) } : null,
    question,
    partners,
  };
  return { v: 1, ready, today, day };
}

/* ------------------------------------------------------------- writing */

/** The one write of this file: the row changes in one step, only from the state it was read in, once for each tap id. */
async function change(db: Db, key: { cohortId: string; userId: string; day: string }, clientId: string | null, now: number, decide: (row: Row | null) => Patch | null): Promise<{ before: Row | null; patch: Patch | null }> {
  for (let i = 0; i < 5; i++) {
    const row = await readRow(db, key.cohortId, key.userId, key.day);
    if (row && clientId && row.keys.includes(clientId)) return { before: { ...row }, patch: null };
    const patch = decide(row);
    // Nothing to change: on a row the id is still kept, so this tap can never do something later.
    if (!patch && (!row || !clientId)) return { before: row, patch: null };
    const before = row ? { ...row } : null;
    const keys = clientId ? [...(row?.keys ?? []), clientId].slice(-KEYS) : (row?.keys ?? []);
    const stamp = { ...patch, keys, updated_at: iso(now) };
    if (row) {
      const done = must((await db.from("clinic_day_taps").update({ ...stamp, rev: row.rev + 1 }).eq("cohort_id", key.cohortId).eq("user_id", key.userId).eq("day", key.day).eq("rev", row.rev).select("user_id")) as Res<{ user_id: string }[]>, []);
      if (done.length) return { before, patch };
    } else {
      const r = (await db.from("clinic_day_taps").insert({ cohort_id: key.cohortId, user_id: key.userId, day: key.day, left_later: false, not_there: false, rev: 1, ...stamp })) as Res<unknown>;
      if (r.error?.code !== "23505") {
        must(r, null);
        return { before, patch };
      }
    }
    // Another tap landed in the same moment: look again.
  }
  throw new ApiFail("conflict", "That did not save. Try again.");
}

const NO_LATE: Patch = { late_minutes: null, late_until: null, late_at: null, late_got: null };
const NO_LEFT: Patch = { left_at: null, left_got: null, left_later: false };
const NO_REACHED: Patch = { reached_at: null, reached_got: null };

/** Checks shared by every tap. Answers the day and the moment of the tap (a phone clock that runs ahead counts as now). */
async function own(db: Db, userId: string, b: { date: string; tappedAt?: string }, now: number): Promise<{ p: Place; tap: number }> {
  const said = Math.min(b.tappedAt ? Date.parse(b.tappedAt) : now, now);
  // It arrived on the day itself with the time of another day: the phone's clock is wrong, not the tap.
  const tap = localDate(said) !== b.date && localDate(now) === b.date ? now : said;
  const p = await placeOf(db, userId, b.date);
  if (!p) throw new ApiFail("conflict", "You have no OPD on this day. Reload and look again.");
  if ((await tapsOf(db, [p.a.cohort_id], b.date, [userId])) === null) throw new ApiFail("unavailable", DAY_NOT_READY, { reason: "not_ready" });
  await assertCohortOpen(db, p.a.cohort_id, true);
  if (localDate(tap) !== b.date || now >= instant(addDays(b.date, 1), ARRIVE_UNTIL)) throw new ApiFail("conflict", "You can only do this on the day of your OPD.");
  if (p.session?.status === "cancelled") throw new ApiFail("conflict", "This OPD was cancelled.");
  return { p, tap };
}

const link = (p: Place) => (p.session ? `/admin/clinic/session/${p.session.id}` : `/admin/clinic/travel?cohort=${p.a.cohort_id}`);

/** The same news for who travels with them that day. A missed notice never undoes the tap. */
async function tellPartners(db: Db, userId: string, p: Place, line: (who: string) => { title: string; text: string }): Promise<void> {
  try {
    const ids = await partnersOn(db, p.a.cohort_id, userId, p.a.date, p.a.batch);
    if (!ids.length) return;
    const who = (await namesOf(db, [userId])).get(userId)?.name?.trim() || "Your travel partner";
    await notifyClinic({ userIds: ids, ...line(who), sentBy: null, link: "/opd", linkLabel: "Open OPD" });
  } catch {
    // It still shows on their OPD day.
  }
}

export async function tapDay(db: Db, userId: string, b: ClinicOpdDayTapBody, now: number): Promise<ClinicOpdDayAnswer> {
  const { p, tap } = await own(db, userId, b, now);
  const key = { cohortId: p.a.cohort_id, userId, day: b.date };
  const got = iso(now);
  if (b.action === "reached") {
    await change(db, key, b.clientId, now, (r) => (r?.reached_at ? null : { reached_at: iso(tap), reached_got: got, not_there: false }));
  } else if (b.action === "left") {
    await change(db, key, b.clientId, now, (r) => {
      if (!r?.reached_at) throw new ApiFail("conflict", "Tap I have reached first.");
      // A real tap that arrives late replaces the time said in the evening.
      return r.left_at && !r.left_later ? null : { left_at: iso(Math.max(tap, Date.parse(r.reached_at))), left_got: got, left_later: false };
    });
  } else if (b.action === "late") {
    const until = Math.max(tap, instant(b.date, p.start)) + b.minutes * MIN;
    const { patch } = await change(db, key, b.clientId, now, (r) => {
      if (now - tap > LATE_FRESH_MS || localDate(now) !== b.date) throw new ApiFail("conflict", "This was not sent in time. Call the clinic.", { reason: "too_old" });
      if (r?.reached_at) throw new ApiFail("conflict", "You already said you have reached.");
      if (tap >= endMs(p)) throw new ApiFail("conflict", "This OPD is over.");
      // The same answer tapped twice is not news.
      if (r?.late_minutes === b.minutes && r.late_until && until - Date.parse(r.late_until) < 5 * MIN) return null;
      return { late_minutes: b.minutes, late_until: iso(until), late_at: iso(tap), late_got: got };
    });
    if (patch) await tellAdminsOf(db, userId, (who) => ({ title: `${who} is late`, text: `${who} is late for OPD and will reach at ${clockWords(localTime(until))}.` }), link(p), "Open the OPD");
    if (patch) await tellPartners(db, userId, p, (who) => ({ title: `${who} is late`, text: `${who} is late for OPD and will reach at ${clockWords(localTime(until))}.` }));
  } else if (b.action === "undo") {
    const { patch } = await change(db, key, b.clientId, now, (r) => takeBack(r, b.what, (at) => undoUntil(at, now) !== null));
    if (patch && b.what === "late") await tellAdminsOf(db, userId, (who) => ({ title: `${who} is on time after all`, text: `${who} took back that they are late for OPD.` }), link(p), "Open the OPD");
    if (patch && b.what === "late") await tellPartners(db, userId, p, (who) => ({ title: `${who} is on time after all`, text: `${who} is not late for OPD any more.` }));
  }
  return getOpdDay(db, userId, now, b.date);
}

/** What taking one tap back changes. Null: it is not there (any more). */
function takeBack(r: Row | null, w: "reached" | "left" | "late", mayStill: (got: string | null) => boolean, admin = false): Patch | null {
  const got = w === "reached" ? r?.reached_got : w === "left" ? r?.left_got : r?.late_got;
  if (!r || !got) return admin && w === "left" && r?.not_there ? { not_there: false } : null;
  if (!mayStill(got)) throw new ApiFail("conflict", `You can take this back for ${UNDO_MIN} minutes. Write to the admin to change it now.`, { reason: "too_late" });
  if (w === "late") return NO_LATE;
  if (w === "left") return NO_LEFT;
  if (!admin && r.left_at && !r.left_later) throw new ApiFail("conflict", "Take back I have left first.");
  return { ...NO_REACHED, ...NO_LEFT };
}

/** "When did you leave?" A time or "I did not go", changeable until midnight. It never marks anyone absent. */
export async function answerLeftWhen(db: Db, userId: string, b: ClinicLeftWhenBody, now: number): Promise<ClinicOpdDayAnswer> {
  const { p, tap } = await own(db, userId, b, now);
  if (tap < endMs(p)) throw new ApiFail("conflict", "Your OPD is not over yet. Tap I have left when you go.");
  await change(db, { cohortId: p.a.cohort_id, userId, day: b.date }, b.clientId, now, (r) => {
    if (r?.left_at && !r.left_later) throw new ApiFail("conflict", `You already said you left at ${clockWords(localTime(Date.parse(r.left_at)))}.`);
    if ("notThere" in b) {
      if (r?.reached_at) throw new ApiFail("conflict", "You said you have reached. Write to the admin if that was a mistake.");
      return { ...NO_LEFT, not_there: true };
    }
    const left = instant(b.date, b.leftAt);
    // Reached is kept to the second, the answer to the minute.
    if (left > tap || left + MIN <= earliestLeft(p, r)) throw new ApiFail("bad_request", r?.reached_at ? "Pick a time after you reached, and not later than now." : "Pick a time after your OPD began, and not later than now.", { fields: ["leftAt"] });
    return { left_at: iso(Math.max(left, r?.reached_at ? Date.parse(r.reached_at) : left)), left_got: iso(now), left_later: true, not_there: false };
  });
  return getOpdDay(db, userId, now, b.date);
}

/* --------------------------------------------------------------- admin */

/** The admin takes a tap back, at any time (the route lets only the Super Admin in). */
export async function adminUndoTap(db: Db, b: ClinicAdminDayUndoBody, now: number): Promise<ClinicAdminDayUndoResult> {
  await assertSandbox([b.cohortId]);
  if ((await tapsOf(db, [b.cohortId], b.date, [b.userId])) === null) throw new ApiFail("unavailable", DAY_NOT_READY, { reason: "not_ready" });
  await change(db, { cohortId: b.cohortId, userId: b.userId, day: b.date }, null, now, (r) => takeBack(r, b.what, () => true, true));
  const [row, held] = await Promise.all([readRow(db, b.cohortId, b.userId, b.date), heldOf(db, [b.cohortId], b.date)]);
  return { day: adminTaps(row, held.get(b.userId)) };
}

/** Is there a place for who marked it (2027_01_02_day_reached_by_admin.sql)? */
export async function canMarkReached(db: Db): Promise<boolean> {
  const r = (await db.from("clinic_day_taps").select("reached_mark").limit(1)) as Res<unknown[]>;
  if (r.error && (tableMissing(r.error) || r.error.code === "42703" || r.error.code === "PGRST204")) return false;
  must(r, []);
  return true;
}

/**
 * An admin says that a student is there, for example when their phone is empty. The same one row as the student's own
 * tap, so it is information only. On the day itself, and a tap of the student that is there already stays.
 */
export async function adminReached(db: Db, b: ClinicAdminDayReachedBody, actor: string, now: number): Promise<ClinicAdminDayUndoResult> {
  await assertSandbox([b.cohortId]);
  await assertCohortOpen(db, b.cohortId, true);
  if (b.date !== localDate(now)) throw new ApiFail("conflict", "You can only mark this on the day of the OPD.");
  const p = await placeOf(db, b.userId, b.date);
  if (!p || p.a.cohort_id !== b.cohortId) throw new ApiFail("conflict", "This student has no OPD today. Reload and look again.");
  if (p.session?.status === "cancelled") throw new ApiFail("conflict", "This OPD was cancelled.");
  if (await onLeave(db, b.userId, p)) throw new ApiFail("conflict", "This student is on leave today.");
  if ((await tapsOf(db, [b.cohortId], b.date, [b.userId])) === null) throw new ApiFail("unavailable", DAY_NOT_READY, { reason: "not_ready" });
  if (!(await canMarkReached(db))) throw new ApiFail("unavailable", MARK_NOT_READY, { reason: "not_ready" });
  const at = iso(now);
  // Who marked it is saved in the same write, so a mark never stands there as the student's own.
  await change(db, { cohortId: b.cohortId, userId: b.userId, day: b.date }, null, now, (r) => (r?.reached_at ? null : { reached_at: at, reached_got: at, reached_mark: { by: actor, at }, not_there: false }));
  const [row, held] = await Promise.all([readRow(db, b.cohortId, b.userId, b.date), heldOf(db, [b.cohortId], b.date)]);
  return { day: adminTaps(row, held.get(b.userId)) };
}

/** Everyone planned for one OPD: their day id and what they tapped. `ready` false before the database step. */
export async function opdPeople(db: Db, cohortIds: readonly string[], date: string, batch: ClinicBatch): Promise<{ ready: boolean; people: Record<string, { assignmentId: string; day?: ClinicAdminDayTaps }> }> {
  const [days, taps, held] = await Promise.all([
    db.from("clinic_opd_assignments").select("id, cohort_id, user_id").in("cohort_id", [...cohortIds]).eq("date", date).eq("batch", batch).eq("state", "published"),
    tapsOf(db, cohortIds, date),
    heldOf(db, cohortIds, date),
  ]);
  const people: Record<string, { assignmentId: string; day?: ClinicAdminDayTaps }> = {};
  for (const a of must(days as Res<Pick<AssignmentRow, "id" | "cohort_id" | "user_id">[]>, [])) {
    people[a.user_id] = { assignmentId: a.id, ...(taps ? { day: adminTaps(taps.find((r) => r.user_id === a.user_id && r.cohort_id === a.cohort_id) ?? null, held.get(a.user_id)) } : {}) };
  }
  return { ready: taps !== null, people };
}
