"use server";

/**
 * Website server actions for the OPD planner board and the student's
 * availability form. The same operations, checks and answer shapes as the app
 * routes under /api/app/v1/clinic/admin/opd and /clinic/opd/availability
 * (src/lib/clinic/engine/ops.ts). Any admin reads; changes need the Super Admin
 * or a granted permission; a student only ever acts for themselves.
 *
 * Each answers { ok: true, data } or { ok: false, code, error } (plain words).
 */
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import type { ApiErrorCode, ClinicBatch } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import { clinicDb } from "../db";
import { idOrNull, isUuid } from "../schemas";
import { isDate } from "../time";
import * as ops from "./ops";
import * as s from "./schemas";
import { addMyRange, removeMyRange } from "./away-ranges";
import { myOpdPlan, saveAvailability } from "./students";
import { clearOpdPrefs, opdPrefsSummary, setOpdList, undoClearOpdPrefs } from "./prefs-refill";
import { adminCohort } from "../data";
import { sendNotifications } from "@/lib/notify/send";

export type OpdActionResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string; fields?: string[]; details?: Record<string, unknown> };

async function run<T>(role: "self" | "admin" | "super", fn: (p: Profile) => Promise<T>, limit?: string): Promise<OpdActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return { ok: false, code: role === "self" ? "unauthenticated" : "forbidden", error: role === "self" ? MESSAGE.unauthenticated : MESSAGE.forbidden };
    if (limit && !(await rateLimitWrite(`web:${limit}:${p.id}`, limit === "opd-run" ? 10 : 60))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}), ...(e.details ? { details: e.details } : {}) };
    console.error("opd action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request", undefined, { fields: [...new Set(r.error.issues.map((i) => i.path.join(".")).filter(Boolean))] });
  return r.data;
}
const id = (v: unknown): string => {
  if (typeof v !== "string" || !isUuid(v)) throw new ApiFail("not_found");
  return v;
};
const cohort = (v: unknown) => (typeof v === "string" ? idOrNull(v) : null);
const str = (v: unknown, max = 100) => (typeof v === "string" ? v.slice(0, max) : null);

/* ------------------------------------------------------------- admin */

/** The cohorts an admin may pick, and the one in use (for the OPD list before the planner is set up). */
export async function opdCohorts(cohortId?: string | null) {
  return run("admin", () => adminCohort(clinicDb(), cohort(cohortId)));
}
/** Super Admin: put students on the OPD list, or take them off (by id or pasted emails). */
export async function opdSetList(body: unknown) {
  const r = await run("super", (p) => setOpdList(clinicDb(), parse(s.opdListSchema, body), { id: p.id, email: p.email ?? null }, Date.now()), "opd-list");
  if (r.ok) revalidatePath("/admin/clinic/opd-board");
  return r;
}
/** Super Admin: how many students, on the list, filled and waiting (the confirm step). */
export async function opdPrefsCount(cohortId: unknown) {
  return run("super", () => opdPrefsSummary(clinicDb(), id(cohortId)));
}
/** Super Admin: delete every student's OPD preferences (and days away of students on the list) and ask them to fill them again. Undo for 5 minutes. */
export async function opdClearAllPrefs(body: unknown) {
  const r = await run("super", (p) => clearOpdPrefs(clinicDb(), parse(s.prefsClearSchema, body), { notify: sendNotifications, actor: { id: p.id, email: p.email ?? null } }, Date.now()), "opd-run");
  if (r.ok) revalidatePath("/admin/clinic/opd-board");
  return r;
}
/** Super Admin: within 5 minutes, put everything a clear took back. Nobody is told. */
export async function opdUndoClearPrefs(body: unknown) {
  const r = await run("super", (p) => undoClearOpdPrefs(clinicDb(), parse(s.prefsUndoSchema, body).cohortId, { id: p.id, email: p.email ?? null }, Date.now()), "opd-run");
  if (r.ok) revalidatePath("/admin/clinic/opd-board");
  return r;
}

export async function opdBoard(cohortId?: string | null, q: { list?: string | null; q?: string | null; sort?: string | null } = {}) {
  return run("admin", (p) => ops.board(clinicDb(), p, cohort(cohortId), { list: str(q.list, 40), q: str(q.q), sort: str(q.sort, 20) }, Date.now()));
}
export async function opdRules(cohortId?: string | null) {
  return run("admin", () => ops.rules(clinicDb(), cohort(cohortId)));
}
export async function opdSaveRules(body: unknown) {
  return run("super", (p) => ops.setRules(clinicDb(), p, parse(s.rulesSchema, body), Date.now()), "opd-admin");
}
export async function opdSaveStartRules(body: unknown) {
  return run("super", (p) => ops.setStartRules(clinicDb(), p, parse(s.startRulesSchema, body), Date.now()), "opd-admin");
}
export async function opdPlanNow(body: unknown) {
  return run("super", (p) => ops.planNow(clinicDb(), p, parse(s.runSchema, body), Date.now()), "opd-run");
}
export async function opdApplyRun(runId: unknown) {
  return run("super", (p) => ops.applyRun(clinicDb(), p, id(runId), Date.now()), "opd-run");
}
export async function opdDiscardRun(runId: unknown) {
  return run("super", (p) => ops.discardRun(clinicDb(), p, id(runId), Date.now()), "opd-admin");
}
export async function opdPatchStudent(userId: unknown, body: unknown) {
  return run("super", (p) => ops.studentPatch(clinicDb(), p, id(userId), parse(s.studentPatchSchema, body), Date.now()), "opd-admin");
}
export async function opdDayAction(body: unknown) {
  return run("super", (p) => ops.dayAction(clinicDb(), p, parse(s.dayActionSchema, body), Date.now()), "opd-admin");
}
export async function opdWhy(cohortId: string | null, userId: unknown, date: unknown, batch: unknown) {
  return run("admin", () => {
    if (typeof date !== "string" || !isDate(date) || (batch !== "morning" && batch !== "evening")) throw new ApiFail("bad_request", "Pick a student and one of their days.");
    return ops.why(clinicDb(), cohort(cohortId), id(userId), date, batch as ClinicBatch, Date.now());
  });
}
export async function opdHistory(cohortId: string | null, q: { userId?: string | null; entity?: string | null; cursor?: string | null } = {}) {
  return run("admin", () => ops.history(clinicDb(), cohort(cohortId), { userId: q.userId ? id(q.userId) : null, entity: str(q.entity, 20), cursor: q.cursor && !Number.isNaN(Date.parse(q.cursor)) ? q.cursor : null }));
}
export async function opdCompleteCohort(cohortId: unknown, body: unknown) {
  return run("super", (p) => ops.completeCohort(clinicDb(), p, id(cohortId), parse(s.completeSchema, body), Date.now()), "opd-admin");
}

/** Link students who travel together (admins only; students never can). */
export async function opdLinkPair(body: unknown) {
  return run("super", (p) => ops.addPair(clinicDb(), p, parse(s.pairSchema, body), Date.now()), "opd-admin");
}
/** Unlink one student from their travel group; answers the group as it was (link them again to undo). */
export async function opdUnlinkPair(userId: unknown, cohortId: unknown) {
  return run("super", (p) => ops.removePair(clinicDb(), p, id(cohortId), id(userId), Date.now()), "opd-admin");
}

export async function opdAddAwayRange(body: unknown) {
  return run("super", (p) => ops.addAwayRange(clinicDb(), p, parse(s.adminAwayRangeSchema, body), Date.now()), "opd-admin");
}
export async function opdPatchAwayRange(rangeId: unknown, body: unknown) {
  return run("super", (p) => ops.patchAwayRange(clinicDb(), p, id(rangeId), parse(s.adminAwayRangePatchSchema, body), Date.now()), "opd-admin");
}
export async function opdRemoveAwayRange(rangeId: unknown, cohortId: unknown) {
  return run("super", (p) => ops.removeAwayRange(clinicDb(), p, id(rangeId), id(cohortId), Date.now()), "opd-admin");
}

/* ----------------------------------------------------------- student */

export async function myOpdPlanCard(cohortId?: string | null) {
  return run("self", (p) => myOpdPlan(clinicDb(), p.id, cohort(cohortId), Date.now()));
}
export async function saveMyOpdAvailability(body: unknown) {
  const r = await run("self", (p) => saveAvailability(clinicDb(), p.id, parse(s.availabilitySchema, body), Date.now()), "opd-self");
  // The OPD page and Home show the new availability (also after Back).
  if (r.ok) {
    revalidatePath("/opd");
    revalidatePath("/dashboard");
  }
  return r;
}

/** A stretch of days I cannot come (up to 31 days at once; longer waits for the admin). */
export async function saveMyOpdAwayRange(body: unknown) {
  const r = await run("self", (p) => addMyRange(clinicDb(), p.id, parse(s.awayRangeSchema, body), Date.now()), "opd-self");
  if (r.ok) {
    revalidatePath("/opd");
    revalidatePath("/dashboard");
  }
  return r;
}
export async function removeMyOpdAwayRange(rangeId: unknown) {
  const r = await run("self", (p) => removeMyRange(clinicDb(), p.id, id(rangeId), Date.now()), "opd-self");
  if (r.ok) {
    revalidatePath("/opd");
    revalidatePath("/dashboard");
  }
  return r;
}
