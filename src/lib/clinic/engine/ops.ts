import "server-only";
import { rememberStatus, statusBefore } from "@/lib/cohorts/reopen";
import { ApiFail } from "@/lib/app-api/respond";
import type {
  ClinicOpdAdminAwayRangeBody,
  ClinicOpdAdminAwayRangePatch,
  ClinicOpdAdminAwayRangeResult,
  ClinicOpdBoard,
  ClinicOpdDayActionBody,
  ClinicOpdDayActionResult,
  ClinicOpdPairBody,
  ClinicOpdPairResult,
  ClinicOpdHistory,
  ClinicOpdRules,
  ClinicOpdRulesBody,
  ClinicOpdRun,
  ClinicOpdStartRulesBody,
  ClinicOpdStudentPatch,
  ClinicOpdWhy,
  ClinicBatch,
} from "@/lib/app-api/contract";
import { sendNotifications } from "@/lib/notify/send";
import { refuseWithPapers } from "../batch-end";
import { assertSandbox, namesOf, requireCohort, type Db } from "../data";
import { requireCan, type Who } from "../perm";
import { adminDayAction } from "./apply";
import { boardRowOf, opdBoard, type BoardQuery } from "./board";
import { cohortCompleted, completedText, opdSettingsRaw, OPD_NOT_READY, modeOf, readyOpd, softOpd } from "./guard";
import { opdHistory, recordEvent, whyDay } from "./history";
import { sendScheduleNotices } from "./notify";
import { adminAddRange, adminPatchRange, adminRemoveRange } from "./away-ranges";
import { linkPair, unlinkPair } from "./pairs";
import { applyProposal, discardProposal, runPlanner, runView, type PlanDeps, type RunOutcome, type RunRow } from "./run";
import { getRules, patchStudent, saveRules, saveStartRules } from "./students";

/**
 * What the admin OPD routes and the website's server actions do, with the
 * checks in one place: any admin reads; changes need the Super Admin or a
 * granted permission (src/lib/clinic/perm.ts); test mode keeps an admin to the
 * test cohort; a completed cohort is view only.
 */

/** Writes name their cohort: never the "newest cohort" default that reads use. */
export async function writeCohort(db: Db, cohortId: string | null | undefined): Promise<string> {
  if (!cohortId) throw new ApiFail("bad_request", "Pick a cohort first.", { fields: ["cohortId"] });
  return requireCohort(db, cohortId);
}

const deps = (db: Db, now: number): PlanDeps => ({ db, now, notify: sendNotifications });

async function writable(db: Db, who: Who, cohortId: string, permission: "opd.schedule" | "opd.settings" | "cohorts.manage" = "opd.schedule"): Promise<void> {
  await requireCan(db, who, permission, cohortId);
  await assertSandbox([cohortId]);
  const c = await cohortCompleted(db, cohortId);
  if (c.completed && permission !== "cohorts.manage") throw new ApiFail("conflict", completedText(c.name));
}

export async function board(db: Db, who: Who, cohort: string | null, q: BoardQuery, now: number): Promise<ClinicOpdBoard> {
  return opdBoard(db, who, cohort, q, now);
}

export async function rules(db: Db, cohort: string | null): Promise<ClinicOpdRules> {
  return getRules(db, await requireCohort(db, cohort));
}

export async function setRules(db: Db, who: Who, body: ClinicOpdRulesBody, now: number): Promise<ClinicOpdRules> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId, "opd.settings");
  return saveRules(db, body, who!.id, now);
}

export async function setStartRules(db: Db, who: Who, body: ClinicOpdStartRulesBody, now: number): Promise<ClinicOpdRules> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId, "opd.settings");
  return saveStartRules(db, body, who!.id, now);
}

async function runOf(db: Db, id: string | null): Promise<ClinicOpdRun | null> {
  if (!id) return null;
  const row = softOpd(await db.from("clinic_opd_runs").select("*").eq("id", id).maybeSingle(), null as RunRow | null);
  if (!row) return null;
  const ids = [row.actor, ...((row.violations ?? []).map((v) => v.userId))].filter((x): x is string => !!x);
  const names = await namesOf(db, ids);
  return runView(row, (u) => names.get(u)?.name ?? null);
}

function outcomeError(o: RunOutcome): ApiFail | null {
  switch (o.status) {
    case "not_ready":
      return new ApiFail("unavailable", OPD_NOT_READY);
    case "off":
      return new ApiFail("conflict", "Automatic planning is off for this cohort. Set it to Show me first or On.");
    case "busy":
      return new ApiFail("conflict", "Planning is already running. Try again in a minute.");
    case "completed":
      return new ApiFail("conflict", completedText(null));
    default:
      return null;
  }
}

/** "Plan now": runs at once (Show me first stores a proposal; On writes). The answer is the run, refused or not. */
export async function planNow(db: Db, who: Who, body: { cohortId: string; version?: number }, now: number): Promise<ClinicOpdRun> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  const raw = await opdSettingsRaw(db, body.cohortId);
  if (!raw) throw new ApiFail("unavailable", OPD_NOT_READY);
  if (modeOf(raw) === "off") throw outcomeError({ status: "off", runId: null })!;
  if (typeof body.version === "number" && body.version !== Number(raw.plan_version ?? 0)) throw new ApiFail("conflict", "The schedule just changed. Reload and try again.", { status: "stale", version: Number(raw.plan_version ?? 0) });
  const o = await runPlanner(deps(db, now), body.cohortId, { trigger: "manual", actor: who!.id, record: true });
  const err = outcomeError(o);
  if (err) throw err;
  const run = await runOf(db, o.runId);
  if (!run) throw new ApiFail("server_error", "The plan ran but its record could not be read. Reload OPD.");
  return run;
}

async function runCohort(db: Db, runId: string): Promise<string> {
  const row = readyOpd(await db.from("clinic_opd_runs").select("id, cohort_id").eq("id", runId).maybeSingle(), null as { id: string; cohort_id: string } | null);
  if (!row) throw new ApiFail("not_found", "That plan was not found.");
  return row.cohort_id;
}

/** Apply a waiting proposal (Show me first). */
export async function applyRun(db: Db, who: Who, runId: string, now: number): Promise<ClinicOpdRun> {
  const cohortId = await runCohort(db, runId);
  await writable(db, who, cohortId);
  const o = await applyProposal(deps(db, now), runId, who!.id);
  const err = outcomeError(o);
  if (err) throw err;
  if (o.status === "stale") throw new ApiFail("conflict", o.error ?? "The days changed since this plan was made. Plan again now.");
  if (o.status !== "applied" && o.status !== "refused") throw new ApiFail("conflict", o.error ?? "This plan is no longer waiting. Plan again now.");
  return (await runOf(db, runId))!;
}

export async function discardRun(db: Db, who: Who, runId: string, now: number): Promise<ClinicOpdRun> {
  const cohortId = await runCohort(db, runId);
  await writable(db, who, cohortId);
  const o = await discardProposal(db, runId, who!.id, now);
  if (o.status === "not_ready") throw new ApiFail("unavailable", OPD_NOT_READY);
  if (o.status !== "discarded") throw new ApiFail("conflict", "This plan is no longer waiting.");
  return (await runOf(db, runId))!;
}

export async function studentPatch(db: Db, who: Who, userId: string, body: ClinicOpdStudentPatch, now: number) {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  // The OPD list and clearing preferences: the Super Admin only.
  if ((body.onList !== undefined || body.clearPrefs) && who?.role !== "admin") throw new ApiFail("forbidden", "Only the Super Admin can change the OPD list or clear preferences.");
  const row = await patchStudent(db, userId, body, who!.id, now);
  if (!row) throw new ApiFail("unavailable", OPD_NOT_READY);
  return row;
}

/** Pin, unpin, add, remove, move, fill. Never waits for the planner; the student is told at once. */
export async function dayAction(db: Db, who: Who, body: ClinicOpdDayActionBody, now: number): Promise<ClinicOpdDayActionResult> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  const r = await adminDayAction(db, body, who!.id, now);
  await sendScheduleNotices(db, body.cohortId, now, sendNotifications).catch((e: unknown) => console.warn("opd notice after admin edit:", e instanceof Error ? e.message : e));
  return { version: r.version, row: await boardRowOf(db, body.cohortId, body.userId, now), ...(r.undo !== undefined ? { undo: r.undo } : {}), ...(r.note ? { note: r.note } : {}) };
}

export async function why(db: Db, cohort: string | null, userId: string, date: string, batch: ClinicBatch, now: number): Promise<ClinicOpdWhy> {
  const cohortId = await requireCohort(db, cohort);
  return whyDay(db, { cohortId, userId, date, batch }, now);
}

export async function history(db: Db, cohort: string | null, q: { userId?: string | null; entity?: string | null; cursor?: string | null }): Promise<ClinicOpdHistory> {
  const cohortId = await requireCohort(db, cohort);
  return opdHistory(db, { cohortId, ...q });
}

/** Mark a cohort completed (view only: planning, notices and emails stop) or reopen it. */
export async function completeCohort(db: Db, who: Who, cohortId: string, body: { complete?: true; reopen?: true; reason?: string }, now: number): Promise<{ id: string; status: string; completedAt: string | null }> {
  // Super Admin only, and checked first: this answers app callers of any role.
  if (who?.role !== "admin") throw new ApiFail("forbidden", "Only the Super Admin can end or reopen a batch.");
  await writeCohort(db, cohortId);
  await assertSandbox([cohortId]);
  // Before the update the cohort has no completed column: say so instead of failing on the write.
  const cur = readyOpd(await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle(), null as Record<string, unknown> | null);
  if (cur && !("completed_at" in cur)) throw new ApiFail("unavailable", OPD_NOT_READY);
  const was = cur?.status as string | null | undefined;
  // Papers that wait would never count after the end: he reads them first (../batch-end.ts).
  if (body.complete) await refuseWithPapers(db, cohortId);
  const stamp = new Date(now).toISOString();
  const patch = body.complete ? { status: "ended", completed_at: stamp, completed_by: who.id } : { status: await statusBefore(db, cohortId, cur?.starts_on as string | null | undefined, now), completed_at: null, completed_by: null, reopened_at: stamp, reopened_by: who.id };
  // Only a cohort that is not completed is completed, and only a completed one is reopened (checked in the same write).
  // A batch ended before the completed day was kept (status only) can be reopened too.
  const statusOnly = Boolean(body.reopen && cur && cur.status === "ended" && !cur.completed_at);
  const q = db.from("cohorts").update(patch).eq("id", cohortId);
  const rows = readyOpd(await (body.complete ? q.is("completed_at", null) : (statusOnly ? q.eq("status", "ended") : q.not("completed_at", "is", null))).select("id, status, completed_at"), [] as { id: string; status: string; completed_at: string | null }[]);
  if (!rows[0]) throw new ApiFail("conflict", body.complete ? "This batch has already ended." : "This batch has not ended, so there is nothing to reopen.");
  if (body.complete) await rememberStatus(db, cohortId, was, who.id, body.reason);
  else await recordEvent(db, { cohort_id: cohortId, entity: "cohort", action: "reopened", actor: who.id, reason: body.reason ?? null });
  return { id: rows[0].id, status: rows[0].status, completedAt: rows[0].completed_at };
}

/* ------------------------------------------------ stretches of days away */

/** Add a stretch for a student (an admin override; any length). */
export async function addAwayRange(db: Db, who: Who, body: ClinicOpdAdminAwayRangeBody, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  return adminAddRange(db, who!.id, body, now);
}

/** Change, approve or decline a stretch. */
export async function patchAwayRange(db: Db, who: Who, id: string, body: ClinicOpdAdminAwayRangePatch, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  return adminPatchRange(db, who!.id, id, body, now);
}

/** Remove a stretch; answers it so it can be put back. */
export async function removeAwayRange(db: Db, who: Who, id: string, cohortId: string, now: number): Promise<ClinicOpdAdminAwayRangeResult> {
  await writeCohort(db, cohortId);
  await writable(db, who, cohortId);
  return adminRemoveRange(db, who!.id, id, cohortId, now);
}

/* ------------------------------------------------ students who travel together */

/** Link students who travel together (admins with the schedule permission only; never students). */
export async function addPair(db: Db, who: Who, body: ClinicOpdPairBody, now: number): Promise<ClinicOpdPairResult> {
  await writeCohort(db, body.cohortId);
  await writable(db, who, body.cohortId);
  return linkPair(db, who!.id, body, now);
}

/** Unlink one student from their travel group; answers the group as it was (link them again to undo). */
export async function removePair(db: Db, who: Who, cohortId: string, userId: string, now: number): Promise<ClinicOpdPairResult> {
  await writeCohort(db, cohortId);
  await writable(db, who, cohortId);
  return unlinkPair(db, who!.id, cohortId, userId, now);
}
