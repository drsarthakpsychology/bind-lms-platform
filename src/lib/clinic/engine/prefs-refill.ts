import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdListBody, ClinicOpdListResult, ClinicOpdPrefField, ClinicOpdPrefsCheck, ClinicOpdPrefsClearBody, ClinicOpdPrefsClearResult, ClinicOpdPrefsSummary } from "@/lib/app-api/contract";
import { auditQuietly } from "@/lib/auth/audit";
import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { assertSandbox, chunk, cohortStudents, fetchAll, studentCohort, type Db } from "../data";
import { missingOpdPrefs, type OpdStudentRow } from "../opd-store";
import type { Shift } from "./types";
import { cohortCompleted, completedText, markOpdDirty, opdSettingsRaw, OPD_NOT_READY, readyOpd, softOpd } from "./guard";
import { recordEvent } from "./history";

/**
 * OPD preferences: filled or waiting, the must-fill pop-up check, the OPD
 * list (only students on it are asked; one taken off is never asked and never
 * planned), and the Super Admin's "clear and ask again" for a cohort.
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

type Profile = Pick<OpdStudentRow, "status" | "duration_key" | "duration_weeks" | "shift" | "on_list"> & { details_locked?: boolean | null };

/** The pop-up rule, pure: on the OPD list, active status, can still set them, and something required missing. */
export function mustFillOf(profile: Profile | null, oldBatch: Shift | null | undefined): { mustFill: boolean; missing: ClinicOpdPrefField[] } {
  const missing = missingOpdPrefs(profile, oldBatch);
  if (!missing.length) return { mustFill: false, missing };
  // Only students the admin put on the OPD list (online-only students and anyone taken off never see it).
  if (profile?.on_list !== true) return { mustFill: false, missing };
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
  // An ended batch never asks (its students keep access, nothing more is asked of them).
  if ((await cohortCompleted(db, c.cohortId)).ended) return NONE;
  // "*": before the OPD list column exists nobody is on the list, so nobody is asked.
  const own = (t: string) => db.from(t).select("*").eq("cohort_id", c.cohortId).eq("user_id", user.id).maybeSingle();
  const profile = softOpd(await own("clinic_opd_students"), null as Profile | null);
  const pref = softOpd(await own("clinic_opd_prefs"), null as { batch: Shift | null } | null);
  const r = mustFillOf(profile, pref?.batch ?? null);
  return { mustFill: r.mustFill, cohortId: c.cohortId, missing: r.mustFill ? r.missing : [] };
}

/* --------------------------------------------------------------- admin */

async function cohortName(db: Db, cohortId: string): Promise<string> {
  const row = softOpd(await db.from("cohorts").select("name").eq("id", cohortId).maybeSingle(), null as { name: string | null } | null);
  if (!row) throw new ApiFail("not_found", "That cohort was not found.");
  return row.name?.trim() || "This cohort";
}

/** How many students, how many on the OPD list, and of those filled and waiting (the confirm step). */
export async function opdPrefsSummary(db: Db, cohortId: string): Promise<ClinicOpdPrefsSummary> {
  if (!(await opdSettingsRaw(db, cohortId))) throw new ApiFail("unavailable", OPD_NOT_READY);
  const name = await cohortName(db, cohortId);
  const ids = (await cohortStudents(db, cohortId)).map((p) => p.userId);
  const profiles = new Map<string, Profile>();
  const prefs = new Map<string, Shift>();
  for (const part of chunk(ids)) {
    for (const r of await fetchAll<Profile & { user_id: string }>(() => db.from("clinic_opd_students").select("*").eq("cohort_id", cohortId).in("user_id", part))) profiles.set(r.user_id, r);
    for (const r of await fetchAll<{ user_id: string; batch: Shift }>(() => db.from("clinic_opd_prefs").select("user_id, batch").eq("cohort_id", cohortId).in("user_id", part))) prefs.set(r.user_id, r.batch);
  }
  const on = ids.filter((id) => profiles.get(id)?.on_list === true);
  const waiting = on.filter((id) => missingOpdPrefs(profiles.get(id) ?? null, prefs.get(id) ?? null).length > 0).length;
  return { cohortId, cohortName: name, students: ids.length, onList: on.length, filled: on.length - waiting, waiting };
}

/** The typed name must match the cohort's name (spacing and case do not count). */
export const sameName = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const REFILL_NOTICE = {
  title: "Fill your OPD preferences again",
  html: "<p>Your OPD preferences were reset. Open OPD and fill them again: morning or evening, and any dates you cannot come. Your OPD days are planned only after you fill them.</p>",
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
  // Only students on the OPD list are told (others are never asked to fill them).
  const ticked = new Set<string>();
  for (const part of chunk(ids)) {
    const r = (await db.from("clinic_opd_students").select("user_id, on_list").eq("cohort_id", cohortId).in("user_id", part)) as { data: { user_id: string; on_list: boolean | null }[] | null; error: unknown };
    for (const row of r.data ?? []) if (row.on_list === true) ticked.add(row.user_id);
  }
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
  if (ticked.size) {
    try {
      const r = await deps.notify({ userIds: [...ticked], title: REFILL_NOTICE.title, html: REFILL_NOTICE.html, sentBy: deps.actor.id, alsoEmail: true });
      notified = r.created;
    } catch (e) {
      console.warn("opd prefs refill notice:", e instanceof Error ? e.message : e);
    }
  }
  return { cleared: ids.length, notified, summary: await opdPrefsSummary(db, cohortId) };
}

/**
 * POST /clinic/admin/opd/list. The caller has checked Super Admin. Puts the
 * named students of the cohort on the OPD list (they are asked to fill their
 * OPD preferences) or takes them off (never asked, not planned). Emails that
 * are not a student of the cohort come back in notFound.
 */
export async function setOpdList(db: Db, body: ClinicOpdListBody, actor: { id: string; email: string | null }, now: number): Promise<ClinicOpdListResult> {
  const cohortId = body.cohortId;
  await assertSandbox([cohortId]);
  const c = await cohortCompleted(db, cohortId);
  if (c.completed) throw new ApiFail("conflict", completedText(c.name));
  if (!(await opdSettingsRaw(db, cohortId))) {
    // The first list of a cohort without OPD settings: a settings row with every default (the planner stays off, no seats).
    readyOpd(await db.from("clinic_opd_settings").upsert({ cohort_id: cohortId }, { onConflict: "cohort_id", ignoreDuplicates: true }), null);
    if (!(await opdSettingsRaw(db, cohortId))) throw new ApiFail("unavailable", OPD_NOT_READY);
  }
  const students = await cohortStudents(db, cohortId);
  const inCohort = new Set(students.map((p) => p.userId));
  const want = new Set((body.userIds ?? []).filter((id) => inCohort.has(id)));
  const notFound: string[] = [];
  const notInCohort: string[] = [];
  const emails = [...new Set((body.emails ?? []).map((e) => e.trim().toLowerCase()).filter(Boolean))];
  if (emails.length) {
    const found = new Map<string, string>();
    // Emails are matched in any capitals: first the cohort's own students, then anyone else (for "not in this cohort").
    for (const part of chunk([...inCohort])) {
      for (const r of await fetchAll<{ id: string; email: string | null }>(() => db.from("profiles").select("id, email").in("id", part).order("id"))) if (r.email) found.set(r.email.trim().toLowerCase(), r.id);
    }
    const rest = emails.filter((e) => !found.has(e));
    for (const part of chunk(rest)) {
      for (const r of await fetchAll<{ id: string; email: string | null }>(() => db.from("profiles").select("id, email").in("email", part).order("id"))) if (r.email && !found.has(r.email.toLowerCase())) found.set(r.email.toLowerCase(), r.id);
    }
    for (const e of emails) {
      const id = found.get(e);
      if (id && inCohort.has(id)) want.add(id);
      else if (id) notInCohort.push(e);
      else notFound.push(e);
    }
  }
  const ids = [...want];
  const stamp = new Date(now).toISOString();
  for (const part of chunk(ids)) {
    const have = new Set((await fetchAll<{ user_id: string }>(() => db.from("clinic_opd_students").select("user_id").eq("cohort_id", cohortId).in("user_id", part))).map((r) => r.user_id));
    const fresh = part.filter((id) => !have.has(id));
    if (fresh.length) readyOpd(await db.from("clinic_opd_students").insert(fresh.map((user_id) => ({ cohort_id: cohortId, user_id, status: "active", on_list: body.onList, updated_by: actor.id, updated_at: stamp }))), null);
    const old = part.filter((id) => have.has(id));
    if (old.length) readyOpd(await db.from("clinic_opd_students").update({ on_list: body.onList, updated_by: actor.id, updated_at: stamp }).eq("cohort_id", cohortId).in("user_id", old), null);
  }
  if (ids.length) {
    await recordEvent(db, { cohort_id: cohortId, entity: "cohort", action: body.onList ? "opd_list_add" : "opd_list_remove", actor: actor.id, after: { students: ids.length } });
    await markOpdDirty(db, cohortId, "status", now);
    await auditQuietly(db as never, { action: body.onList ? "clinic.opd.list_add" : "clinic.opd.list_remove", targetType: "cohort", targetId: cohortId, details: { students: ids.length, notFound: notFound.length + notInCohort.length }, actor });
  }
  return { changed: ids.length, notFound, notInCohort, summary: await opdPrefsSummary(db, cohortId) };
}
