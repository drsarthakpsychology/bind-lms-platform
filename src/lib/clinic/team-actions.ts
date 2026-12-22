"use server";

/**
 * Website server actions for OPD teams (the same operations as the app routes
 * under /api/app/v1/clinic/opd/team, /opd/day-request and
 * /clinic/admin/opd/{teams,times,day-requests,schedule}). Each checks the
 * website session itself: students act only for themselves, any admin reads,
 * only the Super Admin writes. Answers { ok: true, data } or { ok: false, code, error }.
 */
import type { z } from "zod";
import { requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { clinicDb } from "./db";
import * as dr from "./day-requests";
import { idOrNull, isUuid } from "./schemas";
import * as s from "./team-schemas";
import * as teams from "./teams";

type Role = "self" | "admin" | "super";

async function run<T>(role: Role, fn: (p: Profile) => Promise<T>, limit?: string): Promise<ClinicActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return { ok: false, code: role === "self" ? "unauthenticated" : "forbidden", error: role === "self" ? MESSAGE.unauthenticated : MESSAGE.forbidden };
    if (limit && !(await rateLimitWrite(`web:${limit}:${p.id}`, 60))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}) };
    console.error("clinic teams action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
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

/* student */
export async function clinicMyTeam(cohortId?: string | null) {
  return run("self", (p) => teams.myTeam(clinicDb(), p.id, cohort(cohortId)));
}
export async function clinicRequestDay(input: unknown) {
  return run("self", (p) => dr.requestDay(clinicDb(), p.id, parse(s.dayRequestSchema, input), Date.now()), "clinic");
}
export async function clinicWithdrawDay(requestId: string) {
  return run("self", (p) => dr.withdrawDay(clinicDb(), p.id, id(requestId), Date.now()), "clinic");
}

/* admin */
export async function clinicTeams(cohortId?: string | null) {
  return run("admin", () => teams.teamsView(clinicDb(), cohort(cohortId), Date.now()));
}
export async function clinicBuildTeams(input: unknown) {
  return run("super", (p) => teams.buildTeamsFor(clinicDb(), parse(s.buildTeamsSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicEditTeam(input: unknown) {
  return run("super", (p) => teams.editTeam(clinicDb(), parse(s.teamEditSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicSaveTimes(input: unknown) {
  return run("super", (p) => teams.saveTimes(clinicDb(), parse(s.timesSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicMessageTeam(input: unknown) {
  return run("super", (p) => teams.messageTeam(clinicDb(), parse(s.teamMessageSchema, input), p.id), "clinic-admin");
}
export async function clinicDayRequests(cohortId?: string | null, status?: string | null) {
  return run("admin", () => dr.dayRequestQueue(clinicDb(), cohort(cohortId), status ?? null, Date.now()));
}
export async function clinicDecideDay(requestId: string, input: unknown) {
  return run("super", (p) => dr.decideDayRequest(clinicDb(), id(requestId), parse(s.dayDecisionSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicTeamSchedule(cohortId?: string | null) {
  return run("admin", () => teams.teamSchedule(clinicDb(), cohort(cohortId), Date.now()));
}
export async function clinicUpdateSchedule(input: unknown) {
  return run("super", (p) => teams.updateSchedule(clinicDb(), parse(s.scheduleSyncSchema, input), p.id, Date.now()), "clinic-admin");
}
