import "server-only";
import { ApiFail } from "@/lib/app-api/respond";
import type { ClinicOpdListBody, ClinicOpdListResult, ClinicOpdPrefField, ClinicOpdPrefsCheck, ClinicOpdPrefsClearBody, ClinicOpdPrefsClearResult, ClinicOpdPrefsSummary, ClinicOpdPrefsUndoResult } from "@/lib/app-api/contract";
import { auditQuietly } from "@/lib/auth/audit";
import type { NotifyInput, NotifyReport } from "@/lib/notify/send";
import { assertSandbox, chunk, cohortStudents, fetchAll, studentCohort, type Db } from "../data";
import { missingOpdPrefs, type OpdStudentRow } from "../opd-store";
import type { Shift } from "./types";
import { cohortCompleted, completedText, markOpdDirty, notReadyFail, opdSettingsRaw, OPD_NOT_READY, readyOpd, softOpd } from "./guard";
import { recordEvent } from "./history";
import { opdWindow, windowSet } from "./opd-window";
import { choicesLocked } from "./students";
import { localDate } from "../time";

/**
 * OPD preferences: filled or waiting, the must-fill pop-up check, the OPD
 * list (only students on it are asked; one taken off is never asked and never
 * planned), and the Super Admin's "clear and ask again" for a cohort.
 *
 * "Complete" is the one rule in opd-store (missingOpdPrefs): internship length
 * (and weeks for "other") and time of day. A student without them is
 * needs_details to the planner: no new OPD days, nothing else changes.
 *
 * The clear deletes those answers (clinic_opd_students length, weeks, time
 * of day; the older clinic_opd_prefs pick) and the days away students on the
 * list set themselves. Status, admin overrides, admin entries, assignments,
 * cases, attendance and papers are never touched. A copy is kept on the
 * history row for 5 minutes of Undo.
 */

type Profile = Pick<OpdStudentRow, "status" | "duration_key" | "duration_weeks" | "shift" | "on_list"> & { details_locked?: boolean | null };

/** What the cohort allows right now: the OPD dates are set, and the admin's last day has not passed. Both default to yes. */
export type FillWhen = { datesSet?: boolean; locked?: boolean };

/** The pop-up rule, pure: OPD dates set, before the last day, on the OPD list, active status, and something required missing. */
export function mustFillOf(profile: Profile | null, oldBatch: Shift | null | undefined, when: FillWhen = {}): { mustFill: boolean; missing: ClinicOpdPrefField[] } {
  const missing = missingOpdPrefs(profile, oldBatch);
  if (!missing.length) return { mustFill: false, missing };
  // Only students the admin put on the OPD list (online-only students and anyone taken off never see it).
  if (profile?.on_list !== true) return { mustFill: false, missing };
  if (profile && profile.status !== "active") return { mustFill: false, missing };
  // Nobody is asked before the admin sets the OPD start and end dates (owner, 21 Dec 2026).
  if (when.datesSet === false) return { mustFill: false, missing };
  // The admin's last day locks filled answers only (owner, 21 Dec 2026): a student who never filled still gets the form.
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
  const datesSet = windowSet(await opdWindow(db, c.cohortId, raw));
  const r = mustFillOf(profile, pref?.batch ?? null, { datesSet, locked: choicesLocked(raw, Date.now()) });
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
  const raw = await opdSettingsRaw(db, cohortId);
  if (!raw) throw await notReadyFail(db, cohortId);
  const win = await opdWindow(db, cohortId, raw);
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
  const lockOn = typeof raw.choices_lock_on === "string" ? raw.choices_lock_on.slice(0, 10) : null;
  const lockAt = typeof raw.choices_lock_at === "string" ? raw.choices_lock_at : null;
  return { cohortId, cohortName: name, students: ids.length, onList: on.length, filled: on.length - waiting, waiting, startDate: win.start, endDate: win.end, lockOn, ...("choices_lock_at" in raw ? { lockAt } : {}) };
}

/** The typed name must match the cohort's name (spacing and case do not count). */
export const sameName = (typed: string, name: string) => typed.trim().replace(/\s+/g, " ").toLowerCase() === name.trim().replace(/\s+/g, " ").toLowerCase();

export const REFILL_NOTICE = {
  title: "Fill your OPD preferences again",
  html: "<p>Your OPD preferences were reset. Open OPD and fill them again: the dates you cannot come, and morning or evening. Your OPD days are planned only after you fill them.</p>",
};

export type ClearDeps = {
  notify: (input: NotifyInput) => Promise<NotifyReport>;
  actor: { id: string; email: string | null };
};

/** How long the admin can press Undo after clearing (the same 5 minutes as Undo publish). */
export const CLEAR_UNDO_MS = 5 * 60_000;
/** The history row's reason is the clear's state: the notice waits, was sent, or the clear was undone. */
export const CLEAR_STATE = { held: "Waiting for Undo", sent: "Students told", undone: "Undone" } as const;

type StudentAnswers = { user_id: string; duration_key: string | null; duration_weeks: number | null; shift: string | null; details_saved_at: string | null; details_locked: boolean | null };
type AwayRow = { cohort_id: string; user_id: string; date: string; kind: string; reason: string | null; created_by: string | null };
type RangeRef = { id: string; user_id: string; status: string; created_by: string | null };
/** Everything a clear took away, kept on its history row so Undo can put it back exactly. */
type ClearSnapshot = { students: StudentAnswers[]; prefs: Record<string, unknown>[]; away: AwayRow[]; ranges: { id: string; status: string }[] };

/** A student's own entry (not one an admin made for them). */
const ownEntry = (r: { user_id: string; created_by: string | null }) => r.created_by === null || r.created_by === r.user_id;

/**
 * POST /clinic/admin/opd/prefs-clear. The caller has checked Super Admin.
 * Deletes the OPD preference answers of every student of the cohort and, for
 * students on the OPD list, the days away they set themselves (single days
 * and stretches; an admin's own entries stay). Keeps all of it on one history
 * row for 5 minutes of Undo. Students on the list see the must-fill pop-up at
 * once; their notice and email wait until the Undo time is over (the OPD
 * cron sends them, sendHeldRefillNotices), so an Undo tells nobody anything.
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
  const snap: ClearSnapshot = { students: [], prefs: [], away: [], ranges: [] };
  const ticked = new Set<string>();
  for (const part of chunk(ids)) {
    for (const r of await fetchAll<StudentAnswers & { on_list: boolean | null }>(() => db.from("clinic_opd_students").select("*").eq("cohort_id", cohortId).in("user_id", part))) {
      if (r.on_list === true) ticked.add(r.user_id);
      snap.students.push({ user_id: r.user_id, duration_key: r.duration_key ?? null, duration_weeks: r.duration_weeks ?? null, shift: r.shift ?? null, details_saved_at: r.details_saved_at ?? null, details_locked: r.details_locked ?? null });
    }
    snap.prefs.push(...(await fetchAll<Record<string, unknown>>(() => db.from("clinic_opd_prefs").select("*").eq("cohort_id", cohortId).in("user_id", part))));
  }
  const listed = [...ticked];
  for (const part of chunk(listed)) {
    const away = softOpd(await db.from("clinic_opd_away").select("*").eq("cohort_id", cohortId).eq("kind", "away").in("user_id", part), [] as AwayRow[]) ?? [];
    snap.away.push(...away.filter(ownEntry).map((a) => ({ cohort_id: a.cohort_id, user_id: a.user_id, date: a.date, kind: a.kind, reason: a.reason ?? null, created_by: a.created_by ?? null })));
    // Before the stretches table exists there is nothing to clear there.
    const ranges = softOpd(await db.from("clinic_opd_away_ranges").select("id, user_id, status, created_by").eq("cohort_id", cohortId).in("user_id", part), [] as RangeRef[]) ?? [];
    snap.ranges.push(...ranges.filter((r) => r.status !== "removed" && ownEntry(r)).map((r) => ({ id: r.id, status: r.status })));
  }

  // The snapshot first: if it cannot be kept, nothing is deleted (no Undo would be possible).
  const stamp = new Date(now).toISOString();
  const ev = (await db
    .from("clinic_opd_events")
    .insert({ cohort_id: cohortId, user_id: null, entity: "cohort", action: "prefs_cleared", auto: false, actor: deps.actor.id, before: snap, after: { students: ids.length, onList: listed, awayDays: snap.away.length, stretches: snap.ranges.length }, reason: CLEAR_STATE.held, facts: {}, notified_at: stamp })
    .select("id")
    .single()) as { data: { id: string } | null; error: { code?: string; message?: string } | null };
  readyOpd(ev, null);
  if (!ev.data) throw new ApiFail("server_error", "Could not keep a copy for Undo. Nothing was cleared. Try again.");

  for (const part of chunk(ids)) {
    // The answers: status, admin dates and everything else stay.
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
  // Days away the students on the list set themselves.
  for (const u of listed) {
    const own = snap.away.filter((a) => a.user_id === u).map((a) => a.date);
    for (const part of chunk(own)) readyOpd(await db.from("clinic_opd_away").delete().eq("cohort_id", cohortId).eq("user_id", u).eq("kind", "away").in("date", part), null);
  }
  for (const part of chunk(snap.ranges.map((r) => r.id))) readyOpd(await db.from("clinic_opd_away_ranges").update({ status: "removed", updated_at: stamp }).in("id", part), null);

  await markOpdDirty(db, cohortId, "availability", now);
  await auditQuietly(db as never, { action: "clinic.opd.prefs_cleared", targetType: "cohort", targetId: cohortId, details: { students: ids.length, awayDays: snap.away.length, stretches: snap.ranges.length }, actor: deps.actor });
  return { cleared: ids.length, notified: 0, awayCleared: snap.away.length + snap.ranges.length, undoUntil: new Date(now + CLEAR_UNDO_MS).toISOString(), summary: await opdPrefsSummary(db, cohortId) };
}

type ClearEvent = { id: string; created_at: string; reason: string | null; before: ClearSnapshot | null; after: { onList?: string[] } | null; actor: string | null };

/** The newest clear of the cohort. */
async function lastClear(db: Db, cohortId: string): Promise<ClearEvent | null> {
  const r = softOpd(await db.from("clinic_opd_events").select("*").eq("cohort_id", cohortId).eq("entity", "cohort").eq("action", "prefs_cleared").order("created_at", { ascending: false }).limit(1), [] as ClearEvent[]);
  return r?.[0] ?? null;
}

/**
 * POST /clinic/admin/opd/prefs-clear/undo. The caller has checked Super Admin.
 * Within 5 minutes of the clear: every answer, day away and stretch goes back
 * exactly as it was, and the held notice is never sent. Answers a student
 * saved again in those minutes are kept (theirs is newer).
 */
export async function undoClearOpdPrefs(db: Db, cohortId: string, actor: { id: string; email: string | null }, now: number): Promise<ClinicOpdPrefsUndoResult> {
  await assertSandbox([cohortId]);
  const ev = await lastClear(db, cohortId);
  if (!ev || ev.reason !== CLEAR_STATE.held || !ev.before) throw new ApiFail("conflict", "There is nothing to undo.");
  if (now - Date.parse(ev.created_at) > CLEAR_UNDO_MS) throw new ApiFail("conflict", "Too late to undo. The 5 minutes are over.");
  // Claimed first, so the cron never sends the notice of a clear being undone.
  const claim = (await db.from("clinic_opd_events").update({ reason: CLEAR_STATE.undone }).eq("id", ev.id).eq("reason", CLEAR_STATE.held).select("id")) as { data: unknown[] | null; error: unknown };
  if (claim.error || !claim.data?.length) throw new ApiFail("conflict", "There is nothing to undo.");
  const snap = ev.before;
  const stamp = new Date(now).toISOString();
  // A student who filled the form again meanwhile keeps the new answer.
  const refilled = new Set<string>();
  for (const part of chunk(snap.students.map((x) => x.user_id))) {
    for (const r of await fetchAll<{ user_id: string; shift: string | null }>(() => db.from("clinic_opd_students").select("user_id, shift").eq("cohort_id", cohortId).in("user_id", part))) if (r.shift) refilled.add(r.user_id);
  }
  let restored = 0;
  for (const st of snap.students) {
    if (refilled.has(st.user_id)) continue;
    readyOpd(await db.from("clinic_opd_students").update({ duration_key: st.duration_key, duration_weeks: st.duration_weeks, shift: st.shift, details_saved_at: st.details_saved_at, details_locked: st.details_locked ?? false, updated_by: actor.id, updated_at: stamp }).eq("cohort_id", cohortId).eq("user_id", st.user_id), null);
    restored++;
  }
  const oldPrefs = snap.prefs.filter((p) => !refilled.has(String(p.user_id)));
  for (const part of chunk(oldPrefs, 200)) readyOpd(await db.from("clinic_opd_prefs").upsert(part, { onConflict: "user_id,cohort_id" }), null);
  const away = snap.away.filter((a) => !refilled.has(a.user_id));
  for (const part of chunk(away, 200)) readyOpd(await db.from("clinic_opd_away").upsert(part, { onConflict: "cohort_id,user_id,date" }), null);
  for (const r of snap.ranges) readyOpd(await db.from("clinic_opd_away_ranges").update({ status: r.status, updated_at: stamp }).eq("id", r.id).eq("status", "removed"), null);

  await recordEvent(db, { cohort_id: cohortId, entity: "cohort", action: "prefs_clear_undone", actor: actor.id, after: { students: restored } });
  await markOpdDirty(db, cohortId, "availability", now);
  await auditQuietly(db as never, { action: "clinic.opd.prefs_clear_undone", targetType: "cohort", targetId: cohortId, details: { students: restored }, actor });
  return { restored, summary: await opdPrefsSummary(db, cohortId) };
}

/**
 * The OPD cron: the "fill your OPD preferences again" notice and email of each
 * clear whose Undo time is over, once (the history row is claimed first).
 * Students who filled the form again meanwhile are not told.
 */
export async function sendHeldRefillNotices(db: Db, notify: ClearDeps["notify"], now: number): Promise<{ clears: number; sent: number }> {
  const since = new Date(now - 3 * 86_400_000).toISOString();
  const rows = softOpd(await db.from("clinic_opd_events").select("*").eq("entity", "cohort").eq("action", "prefs_cleared").eq("reason", CLEAR_STATE.held).gte("created_at", since).order("created_at").limit(50), [] as (ClearEvent & { cohort_id: string })[]) ?? [];
  let clears = 0;
  let sent = 0;
  for (const ev of rows) {
    if (now - Date.parse(ev.created_at) <= CLEAR_UNDO_MS) continue;
    const claim = (await db.from("clinic_opd_events").update({ reason: CLEAR_STATE.sent }).eq("id", ev.id).eq("reason", CLEAR_STATE.held).select("id")) as { data: unknown[] | null; error: unknown };
    if (claim.error || !claim.data?.length) continue;
    clears++;
    const listed = (ev.after?.onList ?? []).filter((x): x is string => typeof x === "string");
    const still = new Set<string>();
    for (const part of chunk(listed)) {
      for (const r of await fetchAll<Profile & { user_id: string }>(() => db.from("clinic_opd_students").select("*").eq("cohort_id", ev.cohort_id).in("user_id", part))) {
        if (r.on_list === true && missingOpdPrefs(r, null).length) still.add(r.user_id);
      }
    }
    if (!still.size) continue;
    try {
      const r = await notify({ userIds: [...still], title: REFILL_NOTICE.title, html: REFILL_NOTICE.html, sentBy: ev.actor ?? null, alsoEmail: true });
      sent += r.created;
    } catch (e) {
      console.warn("opd prefs refill notice:", e instanceof Error ? e.message : e);
    }
  }
  return { clears, sent };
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
