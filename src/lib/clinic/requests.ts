import "server-only";
import { z } from "zod";
import type { ClinicRequestDecideBody, ClinicRequestDecideResult, ClinicRequestItem, ClinicRequests, ClinicRequestSection } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { decideLeave, takeBackLeave } from "./admin";
import { takeBackChange } from "./change-requests";
import { adminCohort, assertSandbox, balanceOf, cohortStudents, loadBundle, must, namesOf, reconcileMissed, todayOf, type Db } from "./data";
import { decideDayRequest } from "./day-requests";
import { adminPatchRange, readRanges, shown, type RangeRow } from "./engine/away-ranges";
import { leaveCost } from "./leave";
import { decideOnline, onlineQueue, takeBackOnline } from "./online-store";
import { isOpdKind } from "./scannable";
import { requestsOf, syncSchedule, WEEKDAY_NAMES, isWeekdayRow, type DayRequestRow } from "./teams";
import { hhmm } from "./time";
import type { LeaveRow } from "./types";

/**
 * The admin's one Requests page: Leave (classes), OPD leave and Online attendance, waiting first
 * (oldest first) and then decided (newest first). Approve, Decline and Take back go through the
 * same rules as before for each kind (admin.ts, away-ranges.ts, change-requests.ts,
 * online-store.ts); this file only puts them in one list and one door.
 */

export const requestDecideSchema = z
  .object({
    source: z.enum(["leave", "range", "change", "online"]),
    id: z.string().uuid(),
    decision: z.enum(["approve", "decline", "take_back"]),
    note: z.string().trim().max(200).optional(),
  })
  .strict();

const fmtDay = (date: string) => new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });
const STATUS = { pending: "waiting", approved: "approved", rejected: "declined", declined: "declined" } as const;
/** Decided requests shown in each part. */
const DECIDED_MAX = 60;

type Raw = Omit<ClinicRequestItem, "name" | "roll">;

function changeWhat(r: DayRequestRow): string {
  if (isWeekdayRow(r)) return `Always come on ${WEEKDAY_NAMES[r.weekday!]}s`;
  if (r.kind === "date" && r.from_date) return `Cannot come to OPD on ${fmtDay(r.from_date)}`;
  if (r.kind === "batch" && r.to_batch) return `Move to the ${r.to_batch} OPD`;
  return "Other OPD request";
}

function rangeWhat(r: Pick<RangeRow, "from_date" | "to_date">): string {
  return r.from_date === r.to_date ? `Day off OPD, ${fmtDay(r.from_date)}` : `Days off OPD, ${fmtDay(r.from_date)} to ${fmtDay(r.to_date)}`;
}

/** GET /clinic/admin/requests */
export async function adminRequests(db: Db, cohort: string | null | undefined, canWrite: boolean, now: number): Promise<ClinicRequests> {
  const { cohorts, cohortId } = await adminCohort(db, cohort);
  const sections = (): ClinicRequests["sections"] => ({ leave: { waiting: [], decided: [] }, opd: { waiting: [], decided: [] }, online: { waiting: [], decided: [] } });
  if (!cohortId) return { v: 1, cohorts, cohortId: null, canWrite, sections: sections() };
  const b = await loadBundle(db, cohortId, undefined, { now });
  await reconcileMissed(db, b, (await cohortStudents(db, cohortId)).map((p) => p.userId), todayOf(now));
  const raw: Raw[] = [];

  for (const l of b.leaves) {
    if (l.kind === "missed" || l.status === "cancelled") continue;
    const list = l.session_ids.map((id) => b.sessionById.get(id)).filter((s) => s !== undefined);
    const opd = l.kind === "leave" && list.some((s) => isOpdKind(s.kind));
    const names = list.map((s) => `${opd && isOpdKind(s.kind) ? (s.kind === "opd_morning" ? "Morning OPD" : "Evening OPD") : s.title}, ${fmtDay(s.date)}, ${hhmm(s.start_time)}`);
    const what = names.join("; ") || "A session that was removed";
    raw.push({ id: l.id, section: opd ? "opd" : "leave", source: "leave", userId: l.user_id, what: l.kind === "early" ? `Leave early at ${hhmm(l.leave_at ?? "")}: ${what}` : what, reason: l.reason, status: STATUS[l.status as "pending"], note: l.decision_note, createdAt: l.created_at, decidedAt: l.decided_at, leaves: leavesOf(b, l) });
  }
  // Days off OPD the students asked for (the ones they set themselves in time are their own answers, not requests).
  for (const r of ((await readRanges(db, cohortId).catch(() => null)) ?? []).filter(shown)) {
    if (r.created_by !== r.user_id || (r.status === "approved" && !r.decided_at)) continue;
    raw.push({ id: r.id, section: "opd", source: "range", userId: r.user_id, what: rangeWhat(r), reason: r.reason, status: STATUS[r.status], note: null, createdAt: r.created_at, decidedAt: r.decided_at, leaves: null });
  }
  for (const r of (await requestsOf(db, cohortId)) ?? []) {
    if (r.status === "withdrawn") continue;
    raw.push({ id: r.id, section: "opd", source: "change", userId: r.user_id, what: changeWhat(r), reason: r.reason ?? null, status: STATUS[r.status as "pending"], note: r.decision_note ?? null, createdAt: r.created_at, decidedAt: r.decided_at ?? null, leaves: null });
  }
  const online = await onlineQueue(db, cohortId, "all", now);
  for (const r of online.requests) {
    raw.push({ id: r.id, section: "online", source: "online", userId: r.userId, what: `${r.session.title}, ${fmtDay(r.session.date)}, ${r.session.start}`, reason: r.reason, status: STATUS[r.status as "pending"], note: r.decisionNote, createdAt: r.createdAt, decidedAt: r.decidedAt, leaves: null });
  }

  const names = await namesOf(db, raw.map((r) => r.userId));
  const out = sections();
  for (const r of raw) out[r.section][r.status === "waiting" ? "waiting" : "decided"].push({ ...r, name: names.get(r.userId)?.name ?? null, roll: names.get(r.userId)?.roll ?? null });
  for (const k of Object.keys(out) as ClinicRequestSection[]) {
    out[k].waiting.sort((x, y) => x.createdAt.localeCompare(y.createdAt));
    out[k].decided = out[k].decided.sort((x, y) => (y.decidedAt ?? y.createdAt).localeCompare(x.decidedAt ?? x.createdAt)).slice(0, DECIDED_MAX);
  }
  return { v: 1, cohorts, cohortId, canWrite, sections: out };
}

function leavesOf(b: Awaited<ReturnType<typeof loadBundle>>, l: LeaveRow): ClinicRequestItem["leaves"] {
  const uses = leaveCost(l);
  if (!uses) return null;
  const bal = balanceOf(b, l.user_id);
  return { uses, left: bal.left, over: l.status === "pending" ? bal.used + uses > bal.allowance : l.over_limit };
}

/** POST /clinic/admin/requests/decide */
export async function decideRequest(db: Db, body: ClinicRequestDecideBody, actor: string, now: number): Promise<ClinicRequestDecideResult> {
  const { id } = body;
  const note = body.note?.trim() || undefined;
  if (body.decision === "take_back") await takeBack(db, body.source, id, actor, now);
  else {
    const approve = body.decision === "approve";
    if (body.source === "leave") await decideLeave(db, id, { decision: approve ? "approve" : "reject", ...(note ? { note } : {}) }, actor, now);
    else if (body.source === "change") await decideDayRequest(db, id, { decision: approve ? "approve" : "reject", ...(note ? { note } : {}) }, actor, now);
    else if (body.source === "range") {
      const r = await rangeRow(db, id);
      if (r.status !== "pending") throw new ApiFail("conflict", "This request was already decided. Reload the list.");
      await adminPatchRange(db, actor, id, { cohortId: r.cohort_id, status: approve ? "approved" : "declined" }, now);
    } else {
      const r = await decideOnline(db, { ids: [id], decision: approve ? "approve" : "decline", ...(note ? { note } : {}) }, actor, now);
      if (!r.changed) throw new ApiFail("conflict", approve && r.requests[0]?.status === "pending" ? "This student has approved leave for that class." : "This request was already decided. Reload the list.");
    }
  }
  return body.decision === "take_back"
    ? { ok: true, status: "waiting", message: "Taken back. It is waiting again." }
    : body.decision === "approve"
      ? { ok: true, status: "approved", message: "Approved. The student is told." }
      : { ok: true, status: "declined", message: "Declined. The student is told." };
}

async function rangeRow(db: Db, id: string): Promise<RangeRow> {
  const r = must(await db.from("clinic_opd_away_ranges").select("*").eq("id", id).maybeSingle(), null as RangeRow | null);
  if (!r || !shown(r)) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  await assertSandbox([r.cohort_id]);
  return { ...r };
}

async function takeBack(db: Db, source: ClinicRequestDecideBody["source"], id: string, actor: string, now: number): Promise<void> {
  if (source === "leave") return void (await takeBackLeave(db, id, actor, now));
  if (source === "online") return void (await takeBackOnline(db, id, actor, now));
  if (source === "range") {
    const r = await rangeRow(db, id);
    if (r.status === "pending") throw new ApiFail("conflict", "This request is already waiting.");
    // Waiting days keep the student off those dates just as approved ones do, so no OPD day moves here.
    return void (await adminPatchRange(db, actor, id, { cohortId: r.cohort_id, status: "pending" }, now));
  }
  const row = must(await db.from("clinic_day_requests").select("*").eq("id", id).maybeSingle(), null as DayRequestRow | null);
  if (!row) throw new ApiFail("not_found", "That request was not found. Reload the list.");
  await assertSandbox([row.cohort_id]);
  await takeBackChange(db, row, actor, now);
  // A fixed weekday (the older team schedule): back to the team's days.
  if (isWeekdayRow(row) && row.status === "approved") await syncSchedule(db, row.cohort_id, actor, now, { onlyUsers: [row.user_id], placeNew: false, notify: false });
}
