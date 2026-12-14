"use server";

/**
 * Website server actions for OPD preference rounds (the same operations as the
 * app routes under /api/app/v1/clinic/opd/round, /opd/change-request,
 * /opd/team/chat-link and /clinic/admin/opd/round). Each checks the website
 * session itself: students act only for themselves, any admin reads, only the
 * Super Admin writes. Answers { ok: true, data } or { ok: false, code, error }.
 */
import type { z } from "zod";
import { isSuperAdmin, requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import type { Profile } from "@/lib/auth/session";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { askChange, withdrawChange } from "./change-requests";
import { clinicDb } from "./db";
import { dayRequestQueue, decideDayRequest } from "./day-requests";
import * as s from "./round-schemas";
import * as rounds from "./rounds";
import { idOrNull, isUuid } from "./schemas";
import { myTeam } from "./teams";

type Role = "self" | "admin" | "super";

async function run<T>(role: Role, fn: (p: Profile) => Promise<T>, limit?: string, perMinute = 60): Promise<ClinicActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return { ok: false, code: role === "self" ? "unauthenticated" : "forbidden", error: role === "self" ? MESSAGE.unauthenticated : MESSAGE.forbidden };
    if (limit && !(await rateLimitWrite(`web:${limit}:${p.id}`, perMinute))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}) };
    console.error("clinic round action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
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
export async function clinicMyRound(cohortId?: string | null) {
  return run("self", (p) => rounds.myRound(clinicDb(), p.id, cohort(cohortId), Date.now()));
}
export async function clinicSaveRoundPref(input: unknown) {
  return run("self", (p) => rounds.savePref(clinicDb(), p.id, parse(s.roundPrefSchema, input), Date.now()), "clinic");
}
export async function clinicAskChange(input: unknown) {
  return run("self", (p) => askChange(clinicDb(), p.id, parse(s.changeRequestSchema, input), Date.now()), "clinic");
}
export async function clinicWithdrawChange(requestId: string) {
  return run("self", (p) => withdrawChange(clinicDb(), p.id, id(requestId), Date.now()), "clinic");
}
export async function clinicSetChatLink(input: unknown) {
  return run("self", (p) => rounds.setChatLink(clinicDb(), p.id, parse(s.chatLinkSchema, input), Date.now()), "clinic");
}
/** My team, knowing round mode (keeps `batch`; `mode` and `chatLink` included). */
export async function clinicMyTeamRound(cohortId?: string | null) {
  return run("self", (p) => myTeam(clinicDb(), p.id, cohort(cohortId), { roundAware: true }));
}

/* admin */
export async function clinicRoundAdmin(cohortId?: string | null) {
  return run("admin", (p) => rounds.roundAdmin(clinicDb(), cohort(cohortId), isSuperAdmin(p), Date.now()));
}
export async function clinicOpenRound(input: unknown) {
  return run("super", (p) => rounds.openRound(clinicDb(), parse(s.roundOpenSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicPatchRound(roundId: string, input: unknown) {
  return run("super", (p) => rounds.patchRound(clinicDb(), id(roundId), parse(s.roundPatchSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicRemindRound(roundId: string) {
  return run("super", (p) => rounds.remindRound(clinicDb(), id(roundId), p.id, Date.now()), "clinic-remind", 6);
}
export async function clinicMakeRound(roundId: string, input: unknown) {
  return run("super", (p) => rounds.makeRound(clinicDb(), id(roundId), parse(s.roundMakeSchema, input ?? {}), p.id, Date.now()), "clinic-admin");
}
export async function clinicRoundPreview(roundId: string) {
  return run("admin", () => rounds.previewOf(clinicDb(), id(roundId), Date.now()));
}
export async function clinicEditPreview(roundId: string, input: unknown) {
  return run("super", (p) => rounds.editPreview(clinicDb(), id(roundId), parse(s.previewEditSchema, input), p.id, Date.now()), "clinic-admin");
}
export async function clinicPublishRound(roundId: string, input: unknown) {
  return run("super", (p) => rounds.publishRound(clinicDb(), id(roundId), parse(s.publishSchema, input ?? {}), p.id, Date.now()), "clinic-admin");
}
export async function clinicLiveEdit(roundId: string, input: unknown) {
  return run("super", (p) => rounds.liveEdit(clinicDb(), id(roundId), parse(s.liveEditSchema, input), p.id, Date.now()), "clinic-admin");
}
/** The request queue with change requests (`kinds: "all"`). */
export async function clinicChangeRequests(cohortId?: string | null, status?: string | null) {
  return run("admin", () => dayRequestQueue(clinicDb(), cohort(cohortId), status ?? null, Date.now(), "all"));
}
/** Decide a request; `apply` for change requests (a replacement date, or a team). */
export async function clinicDecideChange(requestId: string, input: unknown) {
  return run("super", (p) => decideDayRequest(clinicDb(), id(requestId), parse(s.changeDecisionSchema, input), p.id, Date.now()), "clinic-admin");
}
