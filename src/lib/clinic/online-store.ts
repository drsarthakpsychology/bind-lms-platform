import "server-only";
import { tellAdminsWaiting } from "@/lib/notify/admin-waiting";
import type {
  ClinicMyOnline,
  ClinicOnlineAssignBody,
  ClinicOnlineAssignOptions,
  ClinicOnlineAssignResult,
  ClinicOnlineBatch,
  ClinicOnlineChoice,
  ClinicOnlineDecideBody,
  ClinicOnlineDecideResult,
  ClinicOnlineQueue,
  ClinicOnlineQueueRow,
  ClinicOnlineRequestBody,
  ClinicOnlineRequestResult,
  ClinicOnlineUndoResult,
  ClinicOnlineWithdrawResult,
} from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { notifyClinic } from "@/lib/notify/clinic";
import { adminCohort, assertSandbox, chunk, cohortStudents, loadBundle, must, namesOf, studentCohort, todayOf, type Bundle, type Db } from "./data";
import { approvedLeaveMap } from "./leave";
import {
  askUntil,
  ASSIGN_MAX,
  checkAsk,
  defaultRange,
  markDue,
  NOT_READY,
  pairKey,
  planAssign,
  ruleProblem,
  sessionsForRule,
  takesOnline,
  toOnlineRequest,
  toOnlineSession,
  type OnlineBatchDetail,
  type OnlineBatchRow,
  type OnlineMarkRow,
  type OnlineRequestRow,
} from "./online";
import { applyDueMarks, onlineMissing } from "./online-apply";
import { addDays, daysBetween, isDate } from "./time";
import { sessionTimes } from "./tracking";
import type { AttendanceRow, SessionRow } from "./types";

/**
 * Online attendance for in-person classes: the student's requests and the
 * admin's queue, decisions, assigns and undo. Rules: ./online.ts. Every read
 * is quiet before the database step (ready: false); every write answers
 * "Online attendance is not switched on yet."
 */

type Res<T> = { data: T | null; error: { code?: string; message?: string } | null };

/** Rows, or null when the online step is not in the database yet. */
function soft<T>(r: Res<T>, fallback: T): T | null {
  if (r.error && onlineMissing(r.error)) return null;
  return must(r, fallback);
}

/** Rows; the online step missing is a plain "not switched on yet" (a row that is simply not there stays null). */
function need<T>(r: Res<T>, fallback: T): T {
  if (r.error && onlineMissing(r.error)) throw new ApiFail("unavailable", NOT_READY);
  return must(r, fallback);
}

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

async function sessionsById(db: Db, ids: readonly string[]): Promise<Map<string, SessionRow>> {
  const out = new Map<string, SessionRow>();
  for (const part of chunk([...new Set(ids)])) for (const s of must(await db.from("clinic_sessions").select("*").in("id", part), [] as SessionRow[])) out.set(s.id, s);
  return out;
}

async function requestsOf(db: Db, filter: { cohortId?: string; userId?: string; ids?: readonly string[] }): Promise<OnlineRequestRow[] | null> {
  const out: OnlineRequestRow[] = [];
  const parts = filter.ids ? chunk([...new Set(filter.ids)]) : [null];
  for (const part of parts) {
    for (let from = 0; from < 50_000; from += 1000) {
      let q = db.from("clinic_online_requests").select("*");
      if (filter.cohortId) q = q.eq("cohort_id", filter.cohortId);
      if (filter.userId) q = q.eq("user_id", filter.userId);
      if (part) q = q.in("id", part);
      const page = soft(await q.order("created_at").range(from, from + 999), [] as OnlineRequestRow[]);
      if (page === null) return null;
      out.push(...page);
      if (page.length < 1000) break;
    }
  }
  return out;
}

/** Writes online present for due marks of these classes now (the rest wait for their class to end). */
async function applyFor(db: Db, cohortId: string, sessionIds: readonly string[], now: number): Promise<OnlineMarkRow[]> {
  if (!sessionIds.length) return [];
  const marks: OnlineMarkRow[] = [];
  for (const part of chunk([...new Set(sessionIds)])) marks.push(...need(await db.from("clinic_online_marks").select("*").eq("cohort_id", cohortId).in("session_id", part), [] as OnlineMarkRow[]));
  const open = marks.filter((m) => !m.applied_at);
  if (!open.length) return marks;
  const sessions = await sessionsById(db, open.map((m) => m.session_id));
  const att: AttendanceRow[] = [];
  for (const part of chunk([...new Set(open.map((m) => m.session_id))])) att.push(...must(await db.from("clinic_attendance").select("*").in("session_id", part), [] as AttendanceRow[]));
  const users = new Set(open.map((m) => m.user_id));
  await applyDueMarks(db, open, sessions, att.filter((a) => users.has(a.user_id)), now);
  return marks;
}

/** Removes marks and the online present rows they wrote (a row changed to in person stays). */
async function removeMarks(db: Db, marks: readonly Pick<OnlineMarkRow, "id">[]): Promise<void> {
  const ids = marks.map((m) => m.id);
  for (const part of chunk(ids)) {
    must(await db.from("clinic_attendance").delete().in("online_mark_id", part).eq("mode", "online"), null);
    must(await db.from("clinic_online_marks").delete().in("id", part), null);
  }
}

/** New marks, one per student and class; one already there is left alone (on conflict do nothing). */
async function insertMarks(db: Db, rows: readonly Omit<OnlineMarkRow, "id" | "applied_at" | "outcome" | "created_at">[]): Promise<void> {
  // A mark from a request was told at the decision (notified_at set); one from the admin is told later.
  for (const part of chunk(rows, 500)) need(await db.from("clinic_online_marks").upsert(part.map((m) => ({ id: crypto.randomUUID(), ...m })), { onConflict: "session_id,user_id", ignoreDuplicates: true }), null);
}

/* ------------------------------------------------------------ student */

type Mine = { cohortId: string; b: Bundle; requests: OnlineRequestRow[] };

async function mine(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<Mine | "none" | "not_ready"> {
  const c = await studentCohort(db, userId, cohort);
  if (!c) return "none";
  const b = await loadBundle(db, c.cohortId, userId, { now });
  if (!b.online) return "not_ready";
  const requests = await requestsOf(db, { cohortId: c.cohortId, userId });
  if (!requests) return "not_ready";
  return { cohortId: c.cohortId, b, requests };
}

function sets(m: Mine, userId: string) {
  const asked = new Set(m.requests.filter((r) => r.status === "pending" || r.status === "approved").map((r) => r.session_id));
  const declined = new Set(m.requests.filter((r) => r.status === "declined").map((r) => r.session_id));
  const marked = new Set((m.b.online ?? []).filter((x) => x.user_id === userId && x.outcome !== "in_person").map((x) => x.session_id));
  const attended = new Set(m.b.att.filter((a) => a.user_id === userId && a.in_at && a.mode !== "online").map((a) => a.session_id));
  const onLeave = new Set(approvedLeaveMap(m.b.leaves.filter((l) => l.user_id === userId)).keys());
  return { asked, declined, marked, attended, onLeave };
}

/** How far ahead a student may ask (the list stays short). */
const AHEAD_DAYS = 60;

export async function getMyOnline(db: Db, userId: string, cohort: string | null | undefined, now: number): Promise<ClinicMyOnline> {
  const m = await mine(db, userId, cohort, now);
  if (m === "none") return { v: 1, ready: true, cohortId: null, choices: [], requests: [] };
  if (m === "not_ready") return { v: 1, ready: false, cohortId: null, choices: [], requests: [] };
  const x = sets(m, userId);
  const last = addDays(todayOf(now), AHEAD_DAYS);
  const choices: ClinicOnlineChoice[] = m.b.sessions
    .filter((s) => takesOnline(s) && s.compulsory && s.status === "scheduled" && now <= askUntil(s) && s.date <= last)
    .filter((s) => !x.asked.has(s.id) && !x.declined.has(s.id) && !x.marked.has(s.id) && !x.attended.has(s.id) && !x.onLeave.has(s.id))
    .map((s) => ({ ...toOnlineSession(s), askUntil: new Date(askUntil(s)).toISOString(), past: now > sessionTimes({ date: s.date, start: s.start_time.slice(0, 5), end: s.end_time.slice(0, 5) }).endsAt }));
  const requests = m.requests
    .filter((r) => r.status !== "withdrawn")
    .sort((a, b) => b.created_at.localeCompare(a.created_at))
    .map((r) => toOnlineRequest(r, m.b.sessionById.get(r.session_id)));
  return { v: 1, ready: true, cohortId: m.cohortId, choices, requests };
}

export async function requestOnline(db: Db, userId: string, body: ClinicOnlineRequestBody, now: number): Promise<ClinicOnlineRequestResult> {
  const m = await mine(db, userId, body.cohortId, now);
  if (m === "none") throw new ApiFail("forbidden", "You are not in a cohort yet.");
  if (m === "not_ready") throw new ApiFail("unavailable", NOT_READY);
  const ids = [...body.sessionIds];
  const view = (rows: OnlineRequestRow[]) => ({ requests: rows.map((r) => toOnlineRequest(r, m.b.sessionById.get(r.session_id))) });
  // The same send again (a double tap, Try again after a timeout): the requests already stored are the answer.
  const liveFor = (rows: readonly OnlineRequestRow[]) => ids.map((id) => rows.find((r) => r.session_id === id && (r.status === "pending" || r.status === "approved")));
  const have = liveFor(m.requests);
  if (ids.length && have.every(Boolean)) return view(have as OnlineRequestRow[]);
  const check = checkAsk({ ids, sessions: m.b.sessionById, cohortId: m.cohortId, now, ...sets(m, userId) });
  if (!check.ok) throw new ApiFail("bad_request", check.message, { fields: ["sessionIds"] });
  const reason = body.reason?.trim() || null;
  const r = await db
    .from("clinic_online_requests")
    .insert(ids.map((session_id) => ({ id: crypto.randomUUID(), cohort_id: m.cohortId, user_id: userId, session_id, reason, status: "pending" })))
    .select("*");
  if (r.error?.code === "23505") {
    // Two sends at once: the other one stored them.
    const again = (await requestsOf(db, { cohortId: m.cohortId, userId })) ?? [];
    const got = liveFor(again);
    if (got.every(Boolean)) return view(got as OnlineRequestRow[]);
    throw new ApiFail("conflict", "You already asked for one of those classes. Refresh to see your requests.");
  }
  const saved = need(r as Res<OnlineRequestRow[]>, []);
  if (saved.length) tellAdminsWaiting(db, { kind: "requests_waiting", cohortId: m.cohortId, userId, what: "online" });
  return view(saved);
}

export async function withdrawOnline(db: Db, userId: string, id: string): Promise<ClinicOnlineWithdrawResult> {
  const stamp = new Date().toISOString();
  const done = need(await db.from("clinic_online_requests").update({ status: "withdrawn", updated_at: stamp }).eq("id", id).eq("user_id", userId).eq("status", "pending").select("id"), [] as { id: string }[]);
  if (done.length) return { withdrawn: true };
  const row = need(await db.from("clinic_online_requests").select("status").eq("id", id).eq("user_id", userId).maybeSingle(), null as { status: string } | null);
  if (!row) throw new ApiFail("not_found", "That request was not found.");
  if (row.status === "withdrawn") return { withdrawn: true };
  throw new ApiFail("conflict", "The admin already decided this request, so it cannot be withdrawn.");
}

/* -------------------------------------------------------------- admin */

const STATUSES = ["pending", "approved", "declined", "all"] as const;

async function queueRows(db: Db, rows: readonly OnlineRequestRow[], now: number): Promise<ClinicOnlineQueueRow[]> {
  const sessions = await sessionsById(db, rows.map((r) => r.session_id));
  const names = await namesOf(db, rows.map((r) => r.user_id));
  const over = (s: SessionRow | undefined) => Boolean(s) && now > sessionTimes({ date: s!.date, start: s!.start_time.slice(0, 5), end: s!.end_time.slice(0, 5) }).endsAt;
  return rows.map((r) => ({ ...toOnlineRequest(r, sessions.get(r.session_id)), name: names.get(r.user_id)?.name ?? null, roll: names.get(r.user_id)?.roll ?? null, over: over(sessions.get(r.session_id)) }));
}

export async function onlineQueue(db: Db, cohort: string | null | undefined, status: string | null, now: number): Promise<ClinicOnlineQueue> {
  const want = (STATUSES as readonly string[]).includes(status ?? "") ? (status as ClinicOnlineQueue["status"]) : "pending";
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const empty = { pending: 0, approved: 0, declined: 0 };
  if (!cohortId) return { v: 1, ready: true, cohorts, cohortId: null, status: want, counts: empty, requests: [] };
  const all = await requestsOf(db, { cohortId });
  if (!all) return { v: 1, ready: false, cohorts, cohortId, status: want, counts: empty, requests: [] };
  const counts = { pending: 0, approved: 0, declined: 0 };
  for (const r of all) if (r.status !== "withdrawn") counts[r.status]++;
  const list = all
    .filter((r) => (want === "all" ? r.status !== "withdrawn" : r.status === want))
    .sort((a, b) => (want === "pending" ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));
  return { v: 1, ready: true, cohorts, cohortId, status: want, counts, requests: await queueRows(db, list, now) };
}

function noticeWhat(titles: readonly { title: string; date: string }[]): string {
  return titles.length === 1 ? `${titles[0]!.title} on ${fmtDay(titles[0]!.date)}` : `${titles.length} classes`;
}

/**
 * Approve or decline one or many requests. Approving gives online present for
 * that class (now when it is over, else once it ends). A decided request can
 * be turned the other way. The whole action can be undone with its batchId.
 */
export async function decideOnline(db: Db, body: ClinicOnlineDecideBody, actor: string, now: number): Promise<ClinicOnlineDecideResult> {
  const rows = await requestsOf(db, { ids: body.ids });
  if (!rows) throw new ApiFail("unavailable", NOT_READY);
  if (!rows.length) throw new ApiFail("not_found", "Those requests were not found. Refresh the list.");
  const cohorts = [...new Set(rows.map((r) => r.cohort_id))];
  if (cohorts.length > 1) throw new ApiFail("bad_request", "Pick requests from one cohort at a time.");
  await assertSandbox(cohorts);
  const cohortId = cohorts[0]!;
  const to: OnlineRequestRow["status"] = body.decision === "approve" ? "approved" : "declined";
  const note = body.note?.trim() || null;
  // Approving never covers a class the student has approved leave for (leave wins there): skipped and counted.
  const onLeave = to === "approved" ? await leaveKeys(db, rows.map((r) => r.user_id)) : new Set<string>();
  const targets = rows.filter((r) => r.status !== to && r.status !== "withdrawn" && !onLeave.has(pairKey(r.session_id, r.user_id)));
  let skipped = body.ids.length - targets.length;
  if (!targets.length) return { changed: 0, skipped, batchId: null, requests: await queueRows(db, rows, now) };

  const stamp = new Date(now).toISOString();
  const changes: NonNullable<OnlineBatchDetail["changes"]> = targets.map((r) => ({ id: r.id, from: r.status, to, decidedBy: r.decided_by ?? null, decidedAt: r.decided_at ?? null, note: r.decision_note ?? null }));
  const done: OnlineRequestRow[] = [];
  for (const r of targets) {
    // Only from the state it had: a student's withdraw or another admin's decision at the same moment wins.
    const got = need(await db.from("clinic_online_requests").update({ status: to, decided_by: actor, decided_at: stamp, decision_note: note, updated_at: stamp }).eq("id", r.id).eq("status", r.status).select("*"), [] as OnlineRequestRow[]);
    if (got[0]) done.push(got[0]);
    else skipped++;
  }
  // Nothing changed: no action to undo, nothing in Recent.
  if (!done.length) return { changed: 0, skipped, batchId: null, requests: await queueRows(db, (await requestsOf(db, { ids: body.ids })) ?? rows, now) };
  const kept = new Set(done.map((r) => r.id));
  const batch = need(
    await db
      .from("clinic_online_batches")
      .insert({ id: crypto.randomUUID(), cohort_id: cohortId, kind: "decide", actor, detail: { changes: changes.filter((c) => kept.has(c.id)), reason: note, userIds: [...new Set(done.map((r) => r.user_id))], sessionIds: [...new Set(done.map((r) => r.session_id))] } })
      .select("id")
      .single(),
    null as { id: string } | null,
  );
  const sessions = await sessionsById(db, done.map((r) => r.session_id));
  if (to === "approved") {
    const live = done.filter((r) => sessions.has(r.session_id));
    await insertMarks(db, live.map((r) => ({ cohort_id: cohortId, session_id: r.session_id, user_id: r.user_id, session_date: sessions.get(r.session_id)!.date, source: "request" as const, request_id: r.id, batch_id: batch!.id, reason: r.reason, granted_by: actor, notified_at: stamp })));
  } else {
    const was = done.filter((r) => changes.find((c) => c.id === r.id)?.from === "approved").map((r) => r.id);
    if (was.length) await removeMarks(db, await marksOfRequests(db, was));
  }
  await applyFor(db, cohortId, done.map((r) => r.session_id), now);

  // One notice per student.
  const byUser = new Map<string, { title: string; date: string }[]>();
  for (const r of done) {
    const s = sessions.get(r.session_id);
    byUser.set(r.user_id, [...(byUser.get(r.user_id) ?? []), { title: s?.title ?? "Class", date: s?.date ?? "" }]);
  }
  for (const [userId, list] of byUser) {
    await notifyClinic({
      userIds: [userId],
      title: to === "approved" ? "Online attendance approved" : "Online attendance not approved",
      text: to === "approved" ? `${noticeWhat(list)}: you are marked present online.${note ? ` ${note}` : ""}` : `${noticeWhat(list)}: online attendance was not approved.${note ? ` ${note}` : ""}`,
      sentBy: actor,
    });
  }
  return { changed: done.length, skipped, batchId: batch!.id, requests: await queueRows(db, (await requestsOf(db, { ids: body.ids })) ?? rows, now) };
}

/** "session|user" keys of approved leave for these students. */
async function leaveKeys(db: Db, userIds: readonly string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (const part of chunk([...new Set(userIds)])) {
    const rows = must(await db.from("clinic_leave_requests").select("user_id, session_ids, kind, status").in("user_id", part).eq("status", "approved").eq("kind", "leave"), [] as { user_id: string; session_ids: string[] }[]);
    for (const l of rows) for (const sid of l.session_ids ?? []) out.add(pairKey(sid, l.user_id));
  }
  return out;
}

async function marksOfRequests(db: Db, requestIds: readonly string[]): Promise<OnlineMarkRow[]> {
  const out: OnlineMarkRow[] = [];
  for (const part of chunk([...requestIds])) out.push(...must(await db.from("clinic_online_marks").select("*").in("request_id", part), [] as OnlineMarkRow[]));
  return out;
}

/**
 * Mark students online present for classes: picked ones, or every in-person
 * class on some weekdays between two dates, past and future. Pairs already
 * online, attended in person, or on approved leave are skipped.
 */
export async function assignOnline(db: Db, body: ClinicOnlineAssignBody, actor: string, now: number): Promise<ClinicOnlineAssignResult> {
  const { cohortId } = await adminCohort(db, body.cohortId);
  if (!cohortId) throw new ApiFail("not_found", "Make a cohort first.");
  await assertSandbox([cohortId]);
  const b = await loadBundle(db, cohortId, undefined, { now });
  if (!b.online) throw new ApiFail("unavailable", NOT_READY);
  const people = new Set((await cohortStudents(db, cohortId)).map((p) => p.userId));
  const userIds = [...new Set(body.userIds)];
  if (!userIds.length) throw new ApiFail("bad_request", "Pick at least one student.", { fields: ["userIds"] });
  if (!userIds.every((u) => people.has(u))) throw new ApiFail("bad_request", "One of those students is not in this cohort. Refresh and pick again.", { fields: ["userIds"] });

  const picked = new Map<string, SessionRow>();
  for (const id of body.sessionIds ?? []) {
    const s = b.sessionById.get(id);
    if (!s) throw new ApiFail("bad_request", "One of those classes is not in this cohort. Refresh and pick again.", { fields: ["sessionIds"] });
    if (s.status === "cancelled") throw new ApiFail("bad_request", `${s.title} on ${fmtDay(s.date)} was cancelled. Leave it out.`, { fields: ["sessionIds"] });
    if (!takesOnline(s)) throw new ApiFail("bad_request", `${s.title} is not an in-person class. Pick in-person classes only.`, { fields: ["sessionIds"] });
    picked.set(s.id, s);
  }
  if (body.rule) {
    if (!isDate(body.rule.from) || !isDate(body.rule.to)) throw new ApiFail("bad_request", "Pick a start and an end date.", { fields: ["rule"] });
    const problem = ruleProblem(body.rule);
    if (problem) throw new ApiFail("bad_request", problem, { fields: ["rule"] });
    for (const s of sessionsForRule(b.sessions, cohortId, body.rule)) picked.set(s.id, s);
  }
  if (!body.sessionIds?.length && !body.rule) throw new ApiFail("bad_request", "Pick classes, or weekdays and dates.", { fields: ["sessionIds"] });
  const sessions = [...picked.values()].sort((x, y) => x.date.localeCompare(y.date) || x.start_time.localeCompare(y.start_time));
  if (!sessions.length) throw new ApiFail("bad_request", "There are no in-person classes on those days. Check the weekdays and dates.", { fields: ["rule"] });
  if (sessions.length * userIds.length > ASSIGN_MAX) throw new ApiFail("bad_request", "That is too many at once. Pick fewer students or a shorter date range.");

  const users = new Set(userIds);
  const marked = new Set((b.online ?? []).filter((m) => users.has(m.user_id) && m.outcome !== "in_person").map((m) => pairKey(m.session_id, m.user_id)));
  const attended = new Set(b.att.filter((a) => users.has(a.user_id) && a.in_at && a.mode !== "online").map((a) => pairKey(a.session_id, a.user_id)));
  const onLeave = new Set<string>();
  for (const u of userIds) for (const sid of approvedLeaveMap(b.leaves.filter((l) => l.user_id === u)).keys()) onLeave.add(pairKey(sid, u));
  const plan = planAssign({ userIds, sessions, marked, attended, onLeave });
  const dueNow = plan.make.filter((p) => markDue(p.session, now)).length;
  const result = (batchId: string | null, marked: number, held: number): ClinicOnlineAssignResult => ({
    batchId,
    sessions: sessions.map(toOnlineSession),
    students: userIds.length,
    marked,
    held,
    skipped: { already: plan.already, inPerson: plan.inPerson, onLeave: plan.onLeave },
  });
  if (body.dryRun || !plan.make.length) return result(null, dueNow, plan.make.length - dueNow);

  const reason = body.reason?.trim() || null;
  const batch = need(await db.from("clinic_online_batches").insert({ id: crypto.randomUUID(), cohort_id: cohortId, kind: "assign", actor, detail: { reason, userIds, sessionIds: sessions.map((s) => s.id) } }).select("id").single(), null as { id: string } | null)!;
  await insertMarks(db, plan.make.map((p) => ({ cohort_id: cohortId, session_id: p.session.id, user_id: p.userId, session_date: p.session.date, source: "admin" as const, request_id: null, batch_id: batch.id, reason, granted_by: actor, notified_at: null })));
  const after = await applyFor(db, cohortId, sessions.map((s) => s.id), now);
  const mineNow = after.filter((m) => m.batch_id === batch.id);
  const applied = mineNow.filter((m) => m.outcome === "online").length;
  const held = mineNow.filter((m) => !m.applied_at).length;

  // No notice now: each student is told once their marks count and 2 minutes have passed (see online-apply.ts tellDue),
  // so an Undo straight away sends nothing, and a class still to come is told only after it.
  return result(batch.id, applied, held);
}

/** Puts one action back exactly: an assign's marks go (and the present rows they wrote); decided requests return to their state before. */
export async function undoOnline(db: Db, batchId: string, actor: string, now: number): Promise<ClinicOnlineUndoResult> {
  const batch = need(await db.from("clinic_online_batches").select("*").eq("id", batchId).maybeSingle(), null as OnlineBatchRow | null);
  if (!batch) throw new ApiFail("not_found", "That action was not found.");
  await assertSandbox([batch.cohort_id]);
  if (batch.undone_at) throw new ApiFail("conflict", "This was already undone.");
  const stamp = new Date(now).toISOString();
  // Every step is safe to repeat, and the action is marked undone only after all of them worked:
  // an Undo that fails partway can simply be pressed again and finishes the rest.
  const touched: string[] = [];
  let undone = 0;
  if (batch.kind === "assign") {
    const marks = must(await db.from("clinic_online_marks").select("*").eq("batch_id", batchId), [] as OnlineMarkRow[]);
    await removeMarks(db, marks);
    undone = marks.length;
  } else {
    const changes = [...(batch.detail.changes ?? [])].reverse();
    const current = await requestsOf(db, { ids: changes.map((c) => c.id) });
    if (!current) throw new ApiFail("unavailable", NOT_READY);
    const byId = new Map(current.map((r) => [r.id, r]));
    const back: OnlineRequestRow[] = [];
    for (const c of changes) {
      let r = byId.get(c.id);
      if (!r) continue;
      if (r.status === c.to) {
        const got = must(await db.from("clinic_online_requests").update({ status: c.from, decided_by: c.decidedBy, decided_at: c.decidedAt, decision_note: c.note, updated_at: stamp }).eq("id", c.id).eq("status", c.to).select("*"), [] as OnlineRequestRow[]);
        if (!got[0]) continue; // changed again at this moment: leave it
        r = got[0];
      } else if (r.status !== c.from) continue; // changed again since: leave it
      // Back as it was (now, or by an earlier try that stopped partway): its marks follow.
      undone++;
      back.push(r);
      touched.push(r.session_id);
      if (c.from !== "approved") await removeMarks(db, await marksOfRequests(db, [c.id]));
    }
    const again = back.filter((r) => r.status === "approved");
    if (again.length) {
      const sessions = await sessionsById(db, again.map((r) => r.session_id));
      await insertMarks(db, again.map((r) => ({ cohort_id: r.cohort_id, session_id: r.session_id, user_id: r.user_id, session_date: sessions.get(r.session_id)?.date ?? todayOf(now), source: "request" as const, request_id: r.id, batch_id: null, reason: r.reason, granted_by: actor, notified_at: stamp })));
    }
  }
  await applyFor(db, batch.cohort_id, touched, now);
  const claimed = must(await db.from("clinic_online_batches").update({ undone_at: stamp }).eq("id", batchId).is("undone_at", null).select("id"), [] as { id: string }[]);
  if (!claimed.length) throw new ApiFail("conflict", "This was already undone.");
  return { undone };
}

/**
 * Take back a decision: the request waits again as if it was never decided. An approval's online
 * present goes with it (a check-in in person stays), so the attendance reads as before.
 */
export async function takeBackOnline(db: Db, id: string, actor: string, now: number): Promise<OnlineRequestRow> {
  const rows = await requestsOf(db, { ids: [id] });
  if (!rows) throw new ApiFail("unavailable", NOT_READY);
  const row = rows[0] ? { ...rows[0] } : null;
  if (!row) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  await assertSandbox([row.cohort_id]);
  if (row.status === "pending") throw new ApiFail("conflict", "This request is already waiting.");
  if (row.status === "withdrawn") throw new ApiFail("conflict", "The student withdrew this request.");
  // The marks go first: a stop half way leaves an approved request that can be taken back again.
  if (row.status === "approved") await removeMarks(db, await marksOfRequests(db, [id]));
  const done = need(await db.from("clinic_online_requests").update({ status: "pending", decided_by: null, decided_at: null, decision_note: null, updated_at: new Date(now).toISOString() }).eq("id", id).eq("status", row.status).select("*"), [] as OnlineRequestRow[])[0];
  if (!done) throw new ApiFail("conflict", "This request changed in the meantime. Reload the list.");
  const s = (await sessionsById(db, [row.session_id])).get(row.session_id);
  await notifyClinic({ userIds: [row.user_id], title: "Online request waiting again", text: `${noticeWhat([{ title: s?.title ?? "Class", date: s?.date ?? todayOf(now) }])}: the admin took back the decision. Your request is waiting again.`, sentBy: actor });
  return done;
}

/** The assign screen: students, in-person classes between two dates (default today to 30 days on), and recent actions to undo. */
export async function assignOptions(db: Db, cohort: string | null | undefined, from: string | null, to: string | null, now: number): Promise<ClinicOnlineAssignOptions> {
  const today = todayOf(now);
  const d = defaultRange(today);
  const f = from && isDate(from) ? from : d.from;
  const t = to && isDate(to) ? to : d.to;
  if (t < f) throw new ApiFail("bad_request", "The end date is before the start date.", { fields: ["to"] });
  if (daysBetween(f, t) > 186) throw new ApiFail("bad_request", "Pick at most six months at once.", { fields: ["to"] });
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const base = { v: 1 as const, cohorts, from: f, to: t };
  if (!cohortId) return { ...base, ready: true, cohortId: null, students: [], sessions: [], batches: [] };
  const batches = soft(await db.from("clinic_online_batches").select("*").eq("cohort_id", cohortId).order("created_at", { ascending: false }).limit(15), [] as OnlineBatchRow[]);
  if (batches === null) return { ...base, ready: false, cohortId, students: [], sessions: [], batches: [] };
  const students = (await cohortStudents(db, cohortId)).map((p) => ({ userId: p.userId, name: p.name, roll: p.roll }));
  const rows = must(await db.from("clinic_sessions").select("*").contains("cohort_ids", [cohortId]).gte("date", f).lte("date", t).order("date").order("start_time"), [] as SessionRow[]);
  const sessions = rows.filter((s) => takesOnline(s) && s.status === "scheduled").map(toOnlineSession);
  const names = await namesOf(db, batches.map((x) => x.actor).filter((x): x is string => Boolean(x)));
  const view: ClinicOnlineBatch[] = batches.map((x) => ({
    id: x.id,
    kind: x.kind,
    at: x.created_at,
    by: x.actor ? (names.get(x.actor)?.name ?? "Admin") : null,
    students: x.detail.userIds?.length ?? 0,
    sessions: x.detail.sessionIds?.length ?? 0,
    reason: x.detail.reason ?? null,
    undone: Boolean(x.undone_at),
  }));
  return { ...base, ready: true, cohortId, students, sessions, batches: view };
}
