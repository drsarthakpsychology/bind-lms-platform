import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdPrefField, ClinicOpdPrefsCheck, ClinicOpdPrefsClearBody, ClinicOpdPrefsClearResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";
import { auditQuietly } from "@/lib/auth/audit";
import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { assertSandbox, chunk, cohortStudents, fetchAll, studentCohort, type Db } from "../data";
import { missingOpdPrefs, type OpdStudentRow } from "../opd-store";
import type { Shift } from "./types";
import { cohortCompleted, completedText, markOpdDirty, opdSettingsRaw, OPD_NOT_READY, readyOpd, softOpd } from "./guard";
import { recordEvent } from "./history";

/**
 * OPD preferences: filled or waiting, the must-fill pop-up check, and the
 * Super Admin's "clear and ask again" for a cohort.
 *
 * "Complete" is the one rule in opd-store (missingOpdPrefs): internship length
 * (and weeks for "other") and time of day. A student without them is
 * needs_details to the planner: no new OPD days, nothing else changes.
 *
 * The clear deletes only those answers (clinic_opd_students length, weeks,
 * time of day and the "saved once" lock; the older clinic_opd_prefs pick).
 * Status, admin overrides, dates away, assignments, cases, attendance and
 * papers are never touched. The owner chose a full delete: no copy is kept.
 */

type Profile = Pick<OpdStudentRow, "status" | "duration_key" | "duration_weeks" | "shift"> & { details_locked?: boolean | null };

/** The pop-up rule, pure: active status, can still set them, and something required missing. */
export function mustFillOf(profile: Profile | null, oldBatch: Shift | null | undefined): { mustFill: boolean; missing: ClinicOpdPrefField[] } {
  const missing = missingOpdPrefs(profile, oldBatch);
  if (!missing.length) return { mustFill: false, missing };
  if (profile && profile.status !== "active") return { mustFill: false, missing };
  // Saved once and locked, yet incomplete (an admin removed one): only the admin can fix it, so no pop-up the student cannot close.
  if (profile?.details_locked) return { mustFill: false, missing };
  return { mustFill: true, missing };
}

const NONE: ClinicOpdPrefsCheck = { mustFill: false, cohortId: null, missing: [] };

/** GET /clinic/opd/prefs-check. Students only; anyone else (and every error before the OPD update) gets no pop-up. */
export async function opdPrefsCheck(db: Db, user: { id: string; role: string }): Promise<ClinicOpdPrefsCheck> {
  if (user.role !== "student") return NONE;
  const c = await studentCohort(db, user.id);
  if (!c) return NONE;
  const raw = await opdSettingsRaw(db, c.cohortId);
  if (!raw) return NONE;
  if ((await cohortCompleted(db, c.cohortId)).completed) return NONE;
  const own = (t: string, cols: string) => db.from(t).select(cols).eq("cohort_id", c.cohortId).eq("user_id", user.id).maybeSingle();
  const profile = softOpd(await own("clinic_opd_students", "status, duration_key, duration_weeks, shift, details_locked"), null as Profile | null);
  const pref = softOpd(await own("clinic_opd_prefs", "batch"), null as { batch: Shift | null } | null);
  const r = mustFillOf(profile, pref?.batch ?? null);
  return { mustFill: r.mustFill, cohortId: c.cohortId, missing: r.mustFill ? r.missing : [] };
}

/* --------------------------------------------------------------- admin */

async function cohortName(db: Db, cohortId: string): Promise<string> {
  const row = softOpd(await db.from("cohorts").select("name").eq("id", cohortId).maybeSingle(), null as { name: string | null } | null);
  if (!row) throw new ApiFail("not_found", "That cohort was not found.");
  return row.name?.trim() || "This cohort";
}

/** How many students, filled and waiting (the confirm step and the board count). */
export async function opdPrefsSummary(db: Db, cohortId: string): Promise<ClinicOpdPrefsSummary> {
  if (!(await opdSettingsRaw(db, cohortId))) throw new ApiFail("unavailable", OPD_NOT_READY);
  const name = await cohortName(db, cohortId);
  const ids = (await cohortStudents(db, cohortId)).map((p) => p.userId);
  const profiles = new Map<string, Profile>();
  const prefs = new Map<string, Shift>();
  for (const part of chunk(ids)) {
    for (const r of await fetchAll<Profile & { user_id: string }>(() => db.from("clinic_opd_students").select("user_id, status, duration_key, duration_weeks, shift").eq("cohort_id", cohortId).in("user_id", part))) profiles.set(r.user_id, r);
    for (const r of await fetchAll<{ user_id: string; batch: Shift }>(() => db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId).in("user_id", part))) prefs.set(r.user_id, r.batch);
  }
  const waiting = ids.filter((id) => missingOpdPrefs(profiles.get(id) ?? null, prefs.get(id) ?? null).length > 0).length;
  return { cohortId, cohortName: name, students: ids.length, filled: ids.length - waiting, waiting };
}

/** The typed name must match the cohort's name (spacing and case do not count). */
export const sameName = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const REFILL_NOTICE = {
  title: "Fill your OPD preferences again",
  html: "<p>Your OPD preferences were reset. Open OPD and fill them again: how long your internship is and which time of day suits you. Your OPD days are planned only after you fill them.</p>",
};

export type ClearDeps = {
  notify: (input: NotifyInput) => Promise<NotifyReport>;
  actor: { id: string; email: string | null };
};

/**
 * POST /clinic/admin/opd/prefs-clear. The caller has checked Super Admin.
 * Deletes the OPD preference answers of every student of the cohort, marks the
 * cohort for re-planning, keeps a history row and an audit row, and tells
 * each student (notice and email) to fill them again. No Undo.
 */
export async function clearOpdPrefs(db: Db, body: ClinicOpdPrefsClearBody, deps: ClearDeps, now: number): Promise<ClinicOpdPrefsClearResult> {
  const cohortId = body.cohortId;
  await assertSandbox([cohortId]);
  if (!(await opdSettingsRaw(db, cohortId))) throw new ApiFail("unavailable", OPD_NOT_READY);
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
  const name = await cohortName(db, cohortId);
  if (!sameName(body.confirmName, name)) throw new ApiFail("bad_request", `Type the cohort name exactly: ${name}`, { fields: ["confirmName"] });

  const ids = (await cohortStudents(db, cohortId)).map((p) => p.userId);
  const stamp = new Date(now).toISOString();
  for (const part of chunk(ids)) {
    // Only the answers: status, admin dates, dates away and everything else stay.
    readyOpd(
      await db
        .from("clinic_opd_students")
        .update({ duration_key: null, duration_weeks: null, shift: null, details_saved_at: null, details_locked: false, updated_by: deps.actor.id, updated_at: stamp })
        .eq("cohort_id", cohortId)
        .in("user_id", part),
      null,
    );
    readyOpd(await db.from("clinic_opd_prefs").delete().eq("cohort_id", cohortId).in("user_id", part), null);
  }

  await recordEvent(db, { cohort_id: cohortId, entity: "cohort", action: "prefs_cleared", actor: deps.actor.id, after: { students: ids.length } });
  await markOpdDirty(db, cohortId, "availability", now);
  await auditQuietly(db as never, { action: "clinic.opd.prefs_cleared", targetType: "cohort", targetId: cohortId, details: { students: ids.length }, actor: deps.actor });

  let notified = 0;
  if (ids.length) {
    try {
      const r = await deps.notify({ userIds: ids, title: REFILL_NOTICE.title, html: REFILL_NOTICE.html, sentBy: deps.actor.id, alsoEmail: true });
      notified = r.created;
    } catch (e) {
      console.warn("opd prefs refill notice:", e instanceof Error ? e.message : e);
    }
  }
  return { cleared: ids.length, notified, summary: await opdPrefsSummary(db, cohortId) };
}
