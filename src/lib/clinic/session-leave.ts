import "server-only";
import { z } from "zod";
import type { ClinicLeaveInfo, ClinicLeaveSessionBody, ClinicLeaveSessionResult, ClinicLeaveUndoResult, ClinicLeaving, ClinicLeavingDecisionBody, ClinicLeavingDecisionResult, ClinicLiveAttendance, ClinicLiveDayFields } from "@/lib/app-api/contract";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { findPatientDetails, patientDetailsMessage } from "@/lib/privacy/patient-details";
import { stripMarkup } from "@/lib/sanitize";
import { minutesPresent } from "./attendance";
import { assertSandbox, must, type Db } from "./data";
import { canMarkReached, opdPeople } from "./day-life";
import { goneFrom } from "./opd-days";
import { earlyLeaveMap } from "./leave";
import { keepBack, wasTakenBack } from "./leave-backs";
import { LEAVE_UNDO_MS, leaveUndoUntil } from "./leave-undo";
import { backTo, keepOldMarks, type Mark } from "./old-marks";
import { papersFirstOn } from "./papers-first";
import { isOpdKind } from "./scannable";
import { clockAt } from "./scan-flow";
import { batchOfKind, toSession } from "./timetable";
import { scanGate, sessionTimes, trackingOf } from "./tracking";
import { instant, localDate } from "./time";
import type { LeaveRow, SessionRow } from "./types";

/**
 * Leaving a class or discussion with one tap, without a code. It only fills
 * the leaving time of a student who is already IN: it never makes an
 * attendance row, never writes a check-in and never touches an OPD. Scanning
 * out (scan-flow.ts) works as before, and whichever comes first stays.
 *
 * Free from 15 minutes before the planned end; before that a reason is needed.
 * The reason and what the admin decides live in clinic_session_leaves
 * (2026_12_26_day_life.sql). Before that step: "not ready", and nothing is written.
 */

export const LEAVE_NOT_READY = "Leaving without a code is not switched on yet. Scan the code to mark OUT.";
export const FREE_MIN = 15;
export const LEAVE_REASONS: readonly string[] = ["Not feeling well", "Travel", "Family", "College or work", "Other"];
/** A tap made without internet is taken for this long after the session closed. */
const ARRIVE_MS = 12 * 3_600_000;
const ABSENT = "Made absent after leaving early";

export const leaveSessionSchema = z.object({ attemptId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/), reason: z.string().trim().max(200).optional(), tappedAt: z.string().datetime({ offset: true }).optional() });
export const leavingDecisionSchema = z.object({ userId: z.string().uuid(), decision: z.enum(["fine", "left_early", "absent"]), note: z.string().trim().max(200).optional() });

type LeavingRow = { session_id: string; user_id: string; left_at: string; got_at: string; early: boolean; reason: string | null; attempt_id: string | null; decision: ClinicLeaving["decision"]; decided_by: string | null; decided_at: string | null };
type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

const iso = (ms: number) => new Date(ms).toISOString();
const same = (a: string) => iso(Date.parse(a));
/** The student's leaving row. `ready` false before the database step. */
async function leavingOf(db: Db, sessionId: string, userId: string): Promise<{ ready: boolean; row: LeavingRow | null }> {
  const r = (await db.from("clinic_session_leaves").select("*").eq("session_id", sessionId).eq("user_id", userId).maybeSingle()) as Res<LeavingRow>;
  if (r.error && tableMissing(r.error)) return { ready: false, row: null };
  return { ready: true, row: must(r, null) };
}
const sessionOf = async (db: Db, id: string) => must((await db.from("clinic_sessions").select("*").eq("id", id).maybeSingle()) as Res<SessionRow>, null as SessionRow | null);
const markOf = async (db: Db, sessionId: string, userId: string) => must((await db.from("clinic_attendance").select("*").eq("session_id", sessionId).eq("user_id", userId).maybeSingle()) as Res<Mark>, null as Mark | null);

/** From when this student may leave without a reason: 15 minutes before the end, or the time of an approved "leave early". */
async function freeFrom(db: Db, userId: string, row: SessionRow): Promise<number> {
  const free = sessionTimes(toSession(row)).endsAt - FREE_MIN * 60_000;
  const leaves = must((await db.from("clinic_leave_requests").select("*").eq("user_id", userId).eq("status", "approved")) as Res<LeaveRow[]>, []);
  const at = earlyLeaveMap(leaves).get(row.id);
  return at ? Math.min(free, instant(row.date, at)) : free;
}

/** The class, for a student of its batch. OPD and cancelled classes are refused in words. */
export async function classFor(db: Db, userId: string, sessionId: string): Promise<SessionRow> {
  const [row, member] = await Promise.all([sessionOf(db, sessionId), db.from("cohort_members").select("cohort_id").eq("user_id", userId)]);
  const mine = must(member as Res<{ cohort_id: string }[]>, []).map((m) => m.cohort_id);
  if (!row || !row.cohort_ids.some((c) => mine.includes(c))) throw new ApiFail("not_found", "That class was not found.");
  if (isOpdKind(row.kind)) throw new ApiFail("conflict", "This is an OPD. Tap I have left on your OPD day.");
  return row;
}

export async function leaveInfo(db: Db, userId: string, sessionId: string, now: number): Promise<ClinicLeaveInfo> {
  const row = await classFor(db, userId, sessionId);
  const [{ ready }, att, free] = await Promise.all([leavingOf(db, sessionId, userId), markOf(db, sessionId, userId), freeFrom(db, userId, row)]);
  return {
    v: 1,
    ready,
    sessionId,
    inAt: att?.in_at ?? null,
    outAt: att?.out_at ?? null,
    canLeave: ready && Boolean(att?.in_at) && !att?.out_at && row.status !== "cancelled" && now <= sessionTimes(toSession(row)).closesAt,
    freeFrom: iso(free),
    reasonNeeded: now < free,
    reasons: [...LEAVE_REASONS],
    undoUntil: row.status === "cancelled" ? null : leaveUndoUntil(att, now),
  };
}

export async function leaveSession(db: Db, userId: string, sessionId: string, b: ClinicLeaveSessionBody, now: number): Promise<ClinicLeaveSessionResult> {
  const row = await classFor(db, userId, sessionId);
  const { ready, row: had } = await leavingOf(db, sessionId, userId);
  if (!ready) throw new ApiFail("unavailable", LEAVE_NOT_READY, { reason: "not_ready" });
  const att = await markOf(db, sessionId, userId);
  // Taken back already, and this is an older copy of that press: it must not sign them out again.
  if (att?.out_attempt === undone(b.attemptId) || (att?.out_attempt !== b.attemptId && (await wasTakenBack(db, sessionId, userId, b.attemptId)))) throw new ApiFail("conflict", "You took this back. You are still in the class.", { reason: "undone" });
  const answer = (outAt: string, inAt: string | null, already: boolean, early: boolean, reason: string | null): ClinicLeaveSessionResult => ({
    undoUntil: already ? null : leaveUndoUntil({ in_at: inAt, out_at: outAt, out_method: "tap" }, now),
    sessionId, title: row.title, at: same(outAt), already, early, reason,
    minutes: minutesPresent(inAt, outAt),
    message: already ? `You already left at ${clockAt(outAt)}. Nothing was changed.` : `You left at ${clockAt(outAt)}.${early ? " The admin sees your reason." : ""}`,
  });
  // The same tap sent again: the same answer, and nothing is written.
  if (had?.attempt_id === b.attemptId && att?.out_at) return answer(att.out_at, att.in_at, false, had.early, had.reason);
  if (row.status === "cancelled") throw new ApiFail("conflict", "This class was cancelled.");
  if (!att?.in_at) throw new ApiFail("conflict", had?.decision === "absent" ? "This class counts as missed. Ask the admin if that is wrong." : "You are not marked IN for this class, so there is nothing to leave.", { reason: "not_in" });

  const tap = Math.min(b.tappedAt ? Date.parse(b.tappedAt) : now, now);
  const { closesAt } = sessionTimes(toSession(row));
  const ended = trackingOf(row).endedAt;
  // End signed them out while their own earlier tap was still waiting for internet: the tap is the true time.
  const byEnd = Boolean(ended && att.out_at && att.out_method === "manual" && att.mode !== "online" && Date.parse(att.out_at) === Date.parse(ended) && tap < Date.parse(ended));
  const mineBefore = att.out_attempt === b.attemptId;
  if (att.out_at && !byEnd && !mineBefore) return answer(att.out_at, att.in_at, true, Boolean(had?.early), had?.reason ?? null);
  if (tap > closesAt || now > closesAt + ARRIVE_MS) throw new ApiFail("conflict", "This class is closed. Ask the admin to correct when you left.", { reason: "closed" });
  if (tap < Date.parse(att.in_at)) throw new ApiFail("conflict", `You were marked IN at ${clockAt(att.in_at)}, so you cannot leave before that.`);

  const free = await freeFrom(db, userId, row);
  const early = tap < free;
  const reason = b.reason ? stripMarkup(b.reason).trim().slice(0, 200) || null : null;
  if (early && !reason) throw new ApiFail("bad_request", "Choose why you are leaving early.", { reason: "reason_needed", freeFrom: iso(free), fields: ["reason"] });
  const patient = patientDetailsMessage(findPatientDetails(reason ?? undefined));
  if (patient) throw new ApiFail("bad_request", patient, { fields: ["reason"] });

  const at = mineBefore && att.out_at ? same(att.out_at) : iso(tap);
  if (!mineBefore || !att.out_at) {
    // Only a row with a check-in, and only while its leaving time is as it was read.
    const q = db.from("clinic_attendance").update({ out_at: at, out_method: "tap", out_attempt: b.attemptId, updated_at: iso(now) }).eq("id", att.id).not("in_at", "is", null);
    const wrote = must((await (byEnd ? q.eq("out_at", att.out_at!).eq("out_method", "manual") : q.is("out_at", null)).select("id")) as Res<{ id: string }[]>, []);
    if (!wrote.length) {
      // A scan, another phone or the admin came first: theirs stays.
      const is = await markOf(db, sessionId, userId);
      if (!is?.in_at || !is.out_at) throw new ApiFail("conflict", "That did not save. Try again.");
      if (is.out_attempt !== b.attemptId) return answer(is.out_at, is.in_at, true, false, null);
    }
  }
  must(await db.from("clinic_session_leaves").upsert({ session_id: sessionId, user_id: userId, left_at: at, got_at: iso(now), early, reason, attempt_id: b.attemptId, decision: null, decided_by: null, decided_at: null }, { onConflict: "session_id,user_id" }), null);
  return answer(at, att.in_at, false, early, reason);
}

/** Kept on the mark in place of a Leave press that was taken back. The column holds 64 letters at most. */
const undone = (attemptId: string) => `undo:${attemptId}`.slice(0, 64);

/**
 * Leave was pressed by mistake: in again since their check-in, as if it never happened. Only their own press, only
 * within 5 minutes of it by the server's clock, and only while nobody else has set a time. If the session ended
 * meanwhile, they leave with everybody at its end. Pressed again: the same answer.
 */
export async function undoLeave(db: Db, userId: string, sessionId: string, now: number): Promise<ClinicLeaveUndoResult> {
  const row = await classFor(db, userId, sessionId);
  const [{ row: had }, att] = await Promise.all([leavingOf(db, sessionId, userId), markOf(db, sessionId, userId)]);
  const ended = trackingOf(row).endedAt;
  const answer = (inAt: string, outAt: string | null): ClinicLeaveUndoResult => ({ sessionId, inAt: same(inAt), outAt: outAt && same(outAt), message: outAt ? `You were in until the end, ${clockAt(outAt)}.` : `You are in since ${clockAt(inAt)}.` });
  const dropReason = async () => void (had && !had.decision && must(await db.from("clinic_session_leaves").delete().eq("session_id", sessionId).eq("user_id", userId).is("decision", null), null));
  if (att?.in_at && att.out_method !== "tap" && att.out_attempt?.startsWith("undo:")) {
    await dropReason();
    return answer(att.in_at, att.out_at);
  }
  if (!att?.in_at || !att.out_at || att.out_method !== "tap" || had?.decision) throw new ApiFail("conflict", "There is nothing to undo here.", { reason: "nothing" });
  if (row.status === "cancelled") throw new ApiFail("conflict", "This class was cancelled.");
  if (!leaveUndoUntil(att, now)) throw new ApiFail("conflict", `The 5 minutes are over, so you left at ${clockAt(att.out_at)}. Was that wrong? Tell the admin.`, { reason: "too_late" });
  const press = { left_at: same(att.out_at), attempt_id: att.out_attempt ?? null };
  // The end of the session, when it came after the press.
  const out = ended && Date.parse(ended) >= Date.parse(att.out_at) ? same(ended) : null;
  const wrote = must((await db.from("clinic_attendance").update({ out_at: out, out_method: out ? "manual" : null, out_attempt: undone(att.out_attempt ?? "press"), updated_at: iso(now) }).eq("id", att.id).eq("out_method", "tap").eq("out_at", att.out_at).select("id")) as Res<{ id: string }[]>, []);
  if (!wrote.length) throw new ApiFail("conflict", "That did not save. Try again.");
  await keepBack(db, { session_id: sessionId, user_id: userId, ...press, back_at: iso(now) });
  await dropReason();
  return answer(att.in_at, out);
}

/* --------------------------------------------------------------- admin */

const wire = (r: LeavingRow): ClinicLeaving => ({ at: same(r.left_at), arrivedAt: same(r.got_at), early: r.early, reason: r.reason, decision: r.decision });

/**
 * What the admin says about a leaving, however it was marked (tap, scan or by hand). "absent" empties
 * the check-in and check-out after a copy is saved, so the class counts as missed; "fine" or
 * "left_early" after it gives exactly those times back.
 */
export async function decideLeaving(db: Db, sessionId: string, b: ClinicLeavingDecisionBody, actor: string, now: number): Promise<ClinicLeavingDecisionResult> {
  const row = await sessionOf(db, sessionId);
  if (!row) throw new ApiFail("not_found");
  await assertSandbox(row.cohort_ids);
  if (isOpdKind(row.kind)) throw new ApiFail("bad_request", "For an OPD, mark Present or Absent instead.");
  const { ready, row: had } = await leavingOf(db, sessionId, b.userId);
  if (!ready) throw new ApiFail("unavailable", "This is not switched on yet. It starts once the OPD day database update is run.", { reason: "not_ready" });
  const att = await markOf(db, sessionId, b.userId);
  if (!att || (!had && !(att.in_at && att.out_at))) throw new ApiFail("conflict", "This student has not left yet.");
  if (att.mode === "online") throw new ApiFail("conflict", "This student was online, so there is no leaving time.");
  const s = toSession(row);
  const t = sessionTimes(s);
  const stamp = iso(now);
  let leaving: LeavingRow = had ?? { session_id: sessionId, user_id: b.userId, left_at: att.out_at!, got_at: att.out_at!, early: Date.parse(att.out_at!) < t.endsAt - FREE_MIN * 60_000, reason: null, attempt_id: null, decision: null, decided_by: null, decided_at: null };
  const change = async (patch: Record<string, unknown>) => {
    const done = must((await db.from("clinic_attendance").update(patch).eq("id", att.id).eq("updated_at", att.updated_at!).select("id")) as Res<{ id: string }[]>, []);
    if (!done.length) throw new ApiFail("conflict", "This mark just changed. Reload and try again.");
  };
  let changed = false;
  const outAt = att.out_at;
  if (b.decision === "absent" && att.in_at) {
    if (!outAt) throw new ApiFail("conflict", "This student has not left yet.");
    if (scanGate(s, trackingOf(row), now).in || now < Math.min(t.endsAt, trackingOf(row).endedAt ? Date.parse(trackingOf(row).endedAt!) : t.endsAt)) throw new ApiFail("conflict", "End the session first, then make this student absent.");
    await keepOldMarks(db, [att], ABSENT, stamp);
    await change({ in_at: null, in_method: null, out_at: null, out_method: null, note: `Left at ${clockAt(outAt)}. Made absent by the admin.`, marked_by: actor, updated_at: stamp, ...("on_time" in att ? { on_time: false, on_time_by: null, on_time_at: null } : {}) });
    leaving = { ...leaving, left_at: outAt };
    changed = true;
  } else if (b.decision !== "absent" && !att.in_at) {
    const old = must((await db.from("clinic_attendance_removed").select("*").eq("session_id", sessionId).eq("user_id", b.userId).eq("why", ABSENT).order("removed_at", { ascending: false }).limit(1)) as Res<Mark[]>, [])[0];
    if (!old) throw new ApiFail("conflict", "The earlier times were not found. Mark this student by hand.");
    await change(backTo(old, att));
    changed = true;
  }
  leaving = { ...leaving, decision: b.decision, decided_by: actor, decided_at: stamp };
  must(await db.from("clinic_session_leaves").upsert(leaving, { onConflict: "session_id,user_id" }), null);
  if (changed) {
    const note = b.note?.trim() ? ` ${b.note.trim()}` : "";
    const told = b.decision === "absent" ? { title: `${row.title} counts as missed`, text: `You left at ${clockAt(leaving.left_at)}, so this class counts as missed.${note}` } : { title: `${row.title} counts again`, text: `Your attendance for this class is back.${note}` };
    await notifyClinic({ userIds: [b.userId], ...told, sentBy: actor }).catch(() => 0);
  }
  const words = { fine: "Saved. The class counts as usual.", left_early: "Marked as left early. The class still counts.", absent: "Marked absent. The class counts as missed." };
  return { leaving: wire(leaving), message: words[b.decision] };
}

/** The student can still take it back: he hears of it when the 5 minutes are over. */
const isFinal = (r: LeavingRow, now: number) => Boolean(r.decision) || now >= Date.parse(r.left_at) + LEAVE_UNDO_MS;

/** What the students of one session tapped, beside the attendance and never inside it. */
export async function liveDay(db: Db, live: ClinicLiveAttendance, now: number): Promise<ClinicLiveDayFields> {
  const s = live.session;
  const batch = batchOfKind(s.kind);
  if (batch) {
    const [o, on, mark] = await Promise.all([opdPeople(db, s.cohortIds, s.date, batch), papersFirstOn(db, s.cohortIds), s.date === localDate(now) ? canMarkReached(db).catch(() => true) : true]);
    const gone = s.date <= localDate(now) || s.status === "cancelled" ? await goneFrom(db, s.cohortIds, s.date, s.date).catch(() => []) : [];
    const still = new Set(live.rows.map((r) => r.userId));
    const left = gone.filter((g) => g.batch === batch && !still.has(g.userId)).map(({ userId, name, to }) => ({ userId, name, to }));
    return { dayReady: o.ready, papersFirst: on.size > 0, people: o.people, ...(mark ? {} : { reachedOff: true as const }), ...(left.length ? { gone: left } : {}) };
  }
  const r = (await db.from("clinic_session_leaves").select("*").eq("session_id", s.id)) as Res<LeavingRow[]>;
  if (r.error && tableMissing(r.error)) return { dayReady: false, papersFirst: false, people: {} };
  return { dayReady: true, papersFirst: false, people: Object.fromEntries(must(r, []).filter((x) => isFinal(x, now)).map((x) => [x.user_id, { leaving: wire(x) }])) };
}

/** Leavings with a reason he has not looked at, of these sessions, oldest first (admin Today). None before the database step. */
export async function leavingsToSee(db: Db, sessionIds: readonly string[], since: string, now: number): Promise<(ClinicLeaving & { sessionId: string; userId: string })[]> {
  if (!sessionIds.length) return [];
  const r = (await db.from("clinic_session_leaves").select("*").in("session_id", [...sessionIds]).eq("early", true).is("decision", null).gte("left_at", since).order("left_at")) as Res<LeavingRow[]>;
  if (r.error && tableMissing(r.error)) return [];
  return must(r, []).filter((x) => isFinal(x, now)).map((x) => ({ ...wire(x), sessionId: x.session_id, userId: x.user_id }));
}

/** Takes a decision on a leaving back: the exact times come back after Absent, and it waits for him again. */
export async function takeBackLeaving(db: Db, sessionId: string, userId: string, actor: string, now: number): Promise<void> {
  const { row } = await leavingOf(db, sessionId, userId);
  if (!row?.decision) throw new ApiFail("conflict", "There is nothing to take back here.");
  if (row.decision === "absent") await decideLeaving(db, sessionId, { userId, decision: "fine" }, actor, now);
  must(await db.from("clinic_session_leaves").update({ decision: null, decided_by: null, decided_at: null }).eq("session_id", sessionId).eq("user_id", userId), null);
}
