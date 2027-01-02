"use server";

/**
 * Website server actions for attendance tracking (tracking-admin.ts): the same
 * operations and answers as the app routes. Any admin reads; only the Super
 * Admin writes.
 */
import type { z } from "zod";
import { requireAdmin, requireSuperAdminSandbox } from "@/lib/auth/guards";
import { ApiFail, MESSAGE } from "@/lib/app-api/respond";
import { rateLimitWrite } from "@/lib/rate-limit";
import type { ClinicActionResult } from "./actions";
import { clinicDb } from "./db";
import { idOrNull, isUuid } from "./schemas";
import { recordingSchema, sessionRecording, writeSessionRecording } from "./session-recording";
import * as T from "./tracking-admin";
import { bulkMarkSchema, checkOutAllSchema, onTimeAllSchema, trackingSchema } from "./tracking-schemas";

async function run<T>(write: boolean, fn: (userId: string) => Promise<T>): Promise<ClinicActionResult<T>> {
  try {
    const p = write ? await requireSuperAdminSandbox() : await requireAdmin();
    if (!p) return { ok: false, code: "forbidden", error: MESSAGE.forbidden };
    if (write && !(await rateLimitWrite(`web:clinic-admin:${p.id}`, 60))) throw new ApiFail("rate_limited");
    return { ok: true, data: await fn(p.id) };
  } catch (e) {
    if (e instanceof ApiFail) return { ok: false, code: e.code, error: e.message, ...(Array.isArray(e.details?.fields) ? { fields: e.details.fields as string[] } : {}), ...(typeof e.details?.reason === "string" ? { reason: e.details.reason } : {}) };
    console.error("clinic tracking action failed:", e instanceof Error ? (e.stack ?? e.message) : e);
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

export async function clinicSetTracking(sessionId: string, input: unknown) {
  return run(true, (me) => T.setTracking(clinicDb(), id(sessionId), parse(trackingSchema, input), me, Date.now()));
}
export async function clinicBulkMark(sessionId: string, input: unknown) {
  return run(true, (me) => {
    const b = parse(bulkMarkSchema, input);
    return b.action === "undo" ? T.undoOpdMarks(clinicDb(), id(sessionId), b.undoId, me, Date.now()) : T.bulkMark(clinicDb(), id(sessionId), b, me, Date.now());
  });
}
export async function clinicMarkAllOnTime(sessionId: string, input: unknown) {
  return run(true, (me) => T.markAllOnTime(clinicDb(), id(sessionId), parse(onTimeAllSchema, input), me, Date.now()));
}
export async function clinicSessionAttendanceList(cohortId?: string | null, opts?: { from?: string | null; to?: string | null; q?: string | null; kind?: string | null }) {
  const o = opts ?? {};
  const str = (v: unknown, max = 40) => (typeof v === "string" ? v.slice(0, max) : null);
  return run(false, () => T.sessionAttendanceList(clinicDb(), typeof cohortId === "string" ? idOrNull(cohortId) : null, { from: str(o.from), to: str(o.to), q: str(o.q, 120), kind: str(o.kind) }, Date.now()));
}
export async function clinicAttendanceCsv(sessionId: string) {
  return run(false, () => T.attendanceCsvFor(clinicDb(), id(sessionId), Date.now()));
}
export async function clinicCheckOutAll(sessionId: string, input: unknown) {
  return run(true, (me) => T.checkOutAll(clinicDb(), id(sessionId), parse(checkOutAllSchema, input), me, Date.now()));
}
export async function clinicGiveFullAttendance(sessionId: string, input: unknown) {
  return run(true, (me) => T.giveFullAttendance(clinicDb(), id(sessionId), parse(onTimeAllSchema, input), me, Date.now()));
}
export async function clinicSessionRecording(sessionId: string) {
  return run(false, () => sessionRecording(clinicDb(), id(sessionId), false, Date.now()));
}
export async function clinicSetRecording(sessionId: string, input: unknown) {
  return run(true, () => writeSessionRecording(clinicDb(), id(sessionId), parse(recordingSchema, input).lessonId, Date.now()));
}
