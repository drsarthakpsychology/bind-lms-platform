import "server-only";
import { tableMissing } from "@/lib/app-api/devices";
import { ApiFail } from "@/lib/app-api/respond";
import { chunk, must, type Db } from "../data";
import type { EngineMode } from "../opd-store";
import { isEnded } from "@/lib/cohorts/ended";

/**
 * The OPD planner's guard for the older schedule tools, and the small shared
 * helpers every OPD server file uses (soft reads before the database update,
 * "needs re-planning" marks, completed cohorts).
 *
 * Before supabase/migrations_pending/2026_12_20_opd_adaptive.sql is pasted every
 * function here quietly does nothing: the engine mode reads as "off", nothing
 * is marked, and the old tools work exactly as before.
 */

/** Old tools refused in a cohort the planner runs. */
export const ENGINE_MODE = "This batch is planned automatically. Open OPD to change it.";
/** New OPD screens and writes before the database update. */
export const OPD_NOT_READY = "Automatic OPD planning is not switched on yet. It starts once the OPD planning database update is run.";

/** The cohort has no OPD settings yet, though the database is ready: not a database problem (owner, 21 Dec 2026). */
export const OPD_NO_SETTINGS = "OPD is not set up for this batch yet. Put students on the OPD list in step 1 to start.";
/** The planner is off: a calm fact, never "not switched on" (the admin makes the schedule by hand). */
export const ENGINE_OFF_LINE = "Automatic planning is off. You make the schedule in step 4.";

type DbError = { code?: string; message?: string } | null | undefined;
type Res<T> = { data: T | null; error: DbError };

const OPD_NAMES =
  /clinic_opd_runs|clinic_opd_events|clinic_opd_students|clinic_opd_student_staff|clinic_opd_away|clinic_opd_start_rules|clinic_case_records|clinic_case_papers|staff_permissions|clinic_opd_apply|engine_mode|plan_version|dirty_at|dirty_reasons|last_weekly_on|weekly_run|auto_topups|last_applied_hash|completed_at|origin|pinned|run_id/;

/** A table, column or function of the OPD planning update is not in the database yet. */
export function opdStepMissing(e: DbError): boolean {
  if (!e) return false;
  if (tableMissing(e) || e.code === "42703" || e.code === "PGRST204" || e.code === "PGRST202" || e.code === "42883") return true;
  return OPD_NAMES.test(e.message ?? "") && /does not exist|schema cache|could not find/i.test(e.message ?? "");
}

/** The rows, or null when the OPD planning update is not in the database yet. Other errors throw as usual. */
export function softOpd<T>(r: Res<T>, fallback: T): T | null {
  if (r.error && opdStepMissing(r.error)) return null;
  return must(r as { data: T | null; error: { code?: string; message?: string } | null }, fallback);
}

/** The same as softOpd, but answers 503 with plain words before the update. */
export function readyOpd<T>(r: Res<T>, fallback: T): T {
  // Decided on the error, not the value: a write answers no rows and a read may find none.
  if (r.error && opdStepMissing(r.error)) throw new ApiFail("unavailable", OPD_NOT_READY);
  return must(r as { data: T | null; error: { code?: string; message?: string } | null }, fallback);
}

/** The planner settings row (select *): null when the cohort has none or before the update (no engine_mode column). */
export async function opdSettingsRaw(db: Db, cohortId: string): Promise<Record<string, unknown> | null> {
  const row = softOpd(await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle(), null as Record<string, unknown> | null);
  if (!row || typeof row.engine_mode !== "string") return null;
  return row;
}

export function modeOf(row: Record<string, unknown> | null): EngineMode {
  const m = row?.engine_mode;
  return m === "review" || m === "auto" ? m : "off";
}

/** off, review or auto. "off" with no settings or before the update. */
export async function engineModeOf(db: Db, cohortId: string): Promise<EngineMode> {
  return modeOf(await opdSettingsRaw(db, cohortId));
}

/** True when the planner runs this cohort (Show me first or On). */
export async function engineOn(db: Db, cohortId: string): Promise<boolean> {
  return (await engineModeOf(db, cohortId)) !== "off";
}

/**
 * Called at the top of the older schedule writers (rounds, rotation, Generate,
 * team schedule, change and day requests): refused while the planner runs the
 * cohort. The manual OPD tools (pin, add, remove, move) never call this.
 */
export async function refuseInEngineMode(db: Db, cohortId: string): Promise<void> {
  if (await engineOn(db, cohortId)) throw new ApiFail("conflict", ENGINE_MODE);
}

/**
 * Of these OPD day ids, the ones an older tool may still delete: never a day
 * with a case log, a counted case or something sent for it (deleting it would take the student's
 * record with it).
 */
export async function withoutLogged(db: Db, ids: readonly string[]): Promise<string[]> {
  if (!ids.length) return [];
  const keep = new Set<string>();
  for (const part of chunk([...new Set(ids)])) {
    for (const r of must(await db.from("clinic_case_logs").select("assignment_id").in("assignment_id", part), [] as { assignment_id: string }[])) keep.add(r.assignment_id);
    const recs = softOpd(await db.from("clinic_case_records").select("assignment_id, completion").in("assignment_id", part), [] as { assignment_id: string | null; completion: string }[]);
    for (const r of recs ?? []) if (r.assignment_id && r.completion !== "void") keep.add(r.assignment_id);
  }
  // "I didn't get a case" that the admin still has to answer, or sent back, keeps its day too.
  const { noCasesOn } = await import("../no-case-read");
  for (const c of (await noCasesOn(db, ids)).values()) if (c.state !== "gone") keep.add(c.assignmentId);
  return ids.filter((id) => !keep.has(id));
}

/** Reasons a cohort is marked for re-planning (stored in clinic_opd_settings.dirty_reasons). */
export type DirtyReason = "case_log" | "finish" | "offline_case" | "quota" | "availability" | "leave" | "member" | "seats" | "holiday" | "cancelled" | "status" | "priority" | "start_date" | "pin" | "admin_edit" | "rules" | "pair";

/**
 * "Needs re-planning": the planner looks at the cohort again on a cron tick
 * a couple of minutes later (a burst of marks waits for the last one). Does
 * nothing while the planner is off or before the update. Never throws: the
 * action that marked it has already been saved.
 */
/** Reasons that can take a published day away: the published schedule repairs itself after them (round mode only). */
const REPAIR_REASONS: ReadonlySet<DirtyReason> = new Set(["leave", "availability", "status", "member", "case_log"]);

export async function markOpdDirty(db: Db, cohortId: string, reason: DirtyReason, now: number): Promise<boolean> {
  const marked = await markOnly(db, cohortId, reason, now);
  if (REPAIR_REASONS.has(reason)) await repairAfterChange(db, cohortId, now);
  return marked;
}

/**
 * The published round schedule (automatic planning off) moves days the student can no longer
 * come to (../rounds.ts repairPublished). Loaded at call time (rounds.ts imports this file).
 * Never throws: the change that called it is already saved.
 */
async function repairAfterChange(db: Db, cohortId: string, now: number): Promise<void> {
  try {
    const { repairPublished } = await import("../rounds");
    await repairPublished(db, cohortId, null, now);
  } catch (e) {
    console.warn("opd repair not run:", e instanceof Error ? e.message : e);
  }
}

async function markOnly(db: Db, cohortId: string, reason: DirtyReason, now: number): Promise<boolean> {
  try {
    // One statement in the database: the reason is added to the list, never written over (two marks at once both count).
    if (typeof db.rpc === "function") {
      const r = (await db.rpc("clinic_opd_mark_dirty", { p_cohort: cohortId, p_reason: reason })) as { data: unknown; error: DbError };
      if (!r.error) return r.data === true;
      if (!opdStepMissing(r.error)) {
        console.warn("opd dirty mark not saved:", r.error.code, r.error.message);
        return false;
      }
    }
    // Before 2026_12_20_opd_marks_and_notices.sql: still one statement with no read first. Only the time is
    // set (the reasons list is left as it is rather than written over), and only while the planner runs.
    const { data, error } = await db.from("clinic_opd_settings").update({ dirty_at: new Date(now).toISOString() }).eq("cohort_id", cohortId).in("engine_mode", ["review", "auto"]).select("cohort_id");
    if (error) {
      if (!opdStepMissing(error)) console.warn("opd dirty mark not saved:", error.code, error.message);
      return false;
    }
    return Array.isArray(data) && data.length > 0;
  } catch (e) {
    console.warn("opd dirty mark failed:", e instanceof Error ? e.message : e);
    return false;
  }
}

/**
 * The cohort is completed (status ended with completed_at set). False before the update.
 * `ended` also counts a batch whose status alone says ended (src/lib/cohorts/ended.ts):
 * students are no longer asked for anything there.
 */
export async function cohortCompleted(db: Db, cohortId: string): Promise<{ completed: boolean; ended: boolean; name: string | null }> {
  const row = softOpd(await db.from("cohorts").select("*").eq("id", cohortId).maybeSingle(), null as { name?: string | null; status?: string | null; completed_at?: string | null } | null);
  return { completed: Boolean(row?.completed_at), ended: Boolean(row?.completed_at) || isEnded(row), name: row?.name ?? null };
}

export const completedText = (name: string | null) => `${name?.trim() || "This batch"} has ended. Reopen the batch to make changes.`;

/** Every OPD write refuses in a completed cohort. */
export async function refuseCompleted(db: Db, cohortId: string): Promise<void> {
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
}

/**
 * Why a cohort has no OPD settings: the database step is really missing
 * (OPD_NOT_READY, the only time "database update" words show), or this
 * cohort simply has no row yet (OPD_NO_SETTINGS). Both answer 503 as before.
 */
export async function notReadyFail(db: Db, cohortId: string): Promise<ApiFail> {
  try {
    const r = (await db.from("clinic_opd_settings").select("*").eq("cohort_id", cohortId).maybeSingle()) as { data: Record<string, unknown> | null; error: DbError };
    if (r.error && opdStepMissing(r.error)) return new ApiFail("unavailable", OPD_NOT_READY);
    if (r.error) return new ApiFail("unavailable", OPD_NO_SETTINGS);
    // A row without the planner's columns: the update is not in yet.
    if (r.data && typeof r.data.engine_mode !== "string") return new ApiFail("unavailable", OPD_NOT_READY);
    return new ApiFail("unavailable", OPD_NO_SETTINGS);
  } catch {
    return new ApiFail("unavailable", OPD_NOT_READY);
  }
}
