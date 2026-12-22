"use server";

/**
 * Website server actions for the OPD "Extra days" tab. The same operations,
 * checks and answer shapes as the app routes under
 * /api/app/v1/clinic/admin/opd/extras (src/lib/clinic/extras.ts). Any admin
 * reads; changes need the Super Admin or the opd.schedule permission.
 *
 * Each answers { ok: true, data } or { ok: false, code, error } in plain words.
 */
import type { z } from "zod";
import type { Profile } from "@/lib/auth/session";
import type { ApiErrorCode, ClinicOpdExtrasView } from "@/lib/app-api/contract";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { requireAdmin } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { idOrNull, isUuid } from "@/lib/clinic/schemas";
import { rateLimitWrite } from "@/lib/rate-limit";
import { allocateExtra, createExtra, decideExtra, extrasAdmin, patchExtra, releaseExtra } from "@/lib/clinic/extras";
import { extraAllocateSchema, extraCreateSchema, extraDecideSchema, extraPatchSchema, extraReleaseSchema } from "@/lib/clinic/extras-schemas";

export type ExtrasActionResult<T> = { ok: true; data: T } | { ok: false; code: ApiErrorCode; error: string; fields?: string[] };

const WHAT_TO_DO: Partial<Record<ApiErrorCode, string>> = {
  forbidden: "You do not have permission for this. Ask the Super Admin to give it to you.",
  rate_limited: "Too many changes in a short time. Wait a minute, then try again.",
  server_error: "That did not save because of a problem on our side. Nothing was changed. Try again in a minute.",
};

async function run<T>(fn: (p: Profile) => Promise<T>): Promise<ExtrasActionResult<T>> {
  try {
    const p = await requireAdmin();
    if (!p) return { ok: false, code: "forbidden", error: WHAT_TO_DO.forbidden! };
    if (!(await rateLimitWrite(`web:opd-extras:${p.id}`, 60))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p) };
  } catch (e) {
    if (e instanceof ApiFail) {
      const plain = e.message && e.message !== MESSAGE[e.code] ? e.message : (WHAT_TO_DO[e.code] ?? e.message);
      return { ok: false, code: e.code, error: plain, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}) };
    }
    console.error("opd extras action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: WHAT_TO_DO.server_error! };
  }
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request", undefined, { fields: [...new Set(r.error.issues.map((i) => i.path.join(".")).filter(Boolean))] });
  return r.data;
}
const id = (v: unknown) => (typeof v === "string" && isUuid(v) ? v : (() => { throw new ApiFail("not_found"); })());
const who = (p: Profile) => ({ id: p.id, role: p.role });

export async function extrasList(cohortId: unknown): Promise<ExtrasActionResult<ClinicOpdExtrasView>> {
  return run((p) => extrasAdmin(clinicDb(), who(p), idOrNull(typeof cohortId === "string" ? cohortId : null)));
}
export async function extrasCreate(body: unknown) {
  return run((p) => createExtra(clinicDb(), who(p), parse(extraCreateSchema, body), p.id, Date.now()));
}
export async function extrasPatch(extraId: unknown, body: unknown) {
  return run((p) => patchExtra(clinicDb(), who(p), id(extraId), parse(extraPatchSchema, body), p.id, Date.now()));
}
export async function extrasAllocate(extraId: unknown, body: unknown) {
  return run((p) => allocateExtra(clinicDb(), who(p), id(extraId), parse(extraAllocateSchema, body), p.id));
}
export async function extrasRelease(extraId: unknown, body: unknown) {
  return run((p) => releaseExtra(clinicDb(), who(p), id(extraId), parse(extraReleaseSchema, body), p.id));
}
export async function extrasDecide(extraId: unknown, body: unknown) {
  return run((p) => decideExtra(clinicDb(), who(p), id(extraId), parse(extraDecideSchema, body), p.id, Date.now()));
}
