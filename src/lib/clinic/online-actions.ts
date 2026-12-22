"use server";

/**
 * Website server actions for online attendance (online-store.ts): the same
 * operations and answers as the app routes. A student acts for themselves;
 * any admin reads; only the Super Admin writes.
 */
import { revalidatePath } from "next/cache";
import type { z } from "zod";
import { requireAdmin, requireSession, requireSuperAdminSandbox } from "@/lib/auth/guards";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { clinicDb } from "./db";
import { idOrNull, isUuid } from "./schemas";
import * as O from "./online-store";
import { onlineAssignSchema, onlineDecideSchema, onlineRequestSchema, onlineUndoSchema } from "./online-schemas";

type Role = "self" | "admin" | "super";

async function run<T>(role: Role, fn: (userId: string) => Promise<T>, write = false): Promise<ClinicActionResult<T>> {
  try {
    const p = role === "super" ? await requireSuperAdminSandbox() : role === "admin" ? await requireAdmin() : await requireSession();
    if (!p) return { ok: false, code: role === "self" ? "unauthenticated" : "forbidden", error: role === "self" ? MESSAGE.unauthenticated : MESSAGE.forbidden };
    if (write && !(await rateLimitWrite(`web:${role === "self" ? "clinic" : "clinic-admin"}:${p.id}`, 60))) throw new ApiFail("rate_limited");
    const data = await fn(p.id);
    // Kept pages are out of date after a save (instant Back must not show the old list).
    if (write) revalidatePath(role === "self" ? "/leave" : "/admin/clinic/requests");
    return { ok: true, data };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}) };
    console.error("clinic online action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
    return { ok: false, code: "server_error", error: MESSAGE.server_error };
  }
}

function parse<S extends z.ZodType>(schema: S, input: unknown): z.infer<S> {
  const r = schema.safeParse(input);
  if (!r.success) throw new ApiFail("bad_request", undefined, { fields: [...new Set(r.error.issues.map((i) => i.path.join(".")).filter(Boolean))] });
  return r.data;
}

const cohort = (v: unknown) => (typeof v === "string" ? idOrNull(v) : null);

export async function clinicMyOnline(cohortId?: string | null) {
  return run("self", (u) => O.getMyOnline(clinicDb(), u, cohort(cohortId), Date.now()));
}
export async function clinicRequestOnline(input: unknown) {
  return run("self", (u) => O.requestOnline(clinicDb(), u, parse(onlineRequestSchema, input), Date.now()), true);
}
export async function clinicWithdrawOnline(requestId: string) {
  return run(
    "self",
    (u) => {
      if (typeof requestId !== "string" || !isUuid(requestId)) throw new ApiFail("not_found");
      return O.withdrawOnline(clinicDb(), u, requestId);
    },
    true,
  );
}
export async function clinicOnlineQueue(cohortId?: string | null, status?: string | null) {
  return run("admin", () => O.onlineQueue(clinicDb(), cohort(cohortId), status ?? null, Date.now()));
}
export async function clinicDecideOnline(input: unknown) {
  return run("super", (u) => O.decideOnline(clinicDb(), parse(onlineDecideSchema, input), u, Date.now()), true);
}
export async function clinicOnlineAssignOptions(cohortId?: string | null, from?: string | null, to?: string | null) {
  return run("admin", () => O.assignOptions(clinicDb(), cohort(cohortId), from ?? null, to ?? null, Date.now()));
}
export async function clinicAssignOnline(input: unknown) {
  return run("super", (u) => O.assignOnline(clinicDb(), parse(onlineAssignSchema, input), u, Date.now()), true);
}
export async function clinicUndoOnline(input: unknown) {
  return run("super", (u) => O.undoOnline(clinicDb(), parse(onlineUndoSchema, input).batchId, u, Date.now()), true);
}
