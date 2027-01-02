"use server";

/**
 * The website's door to the attendance tracking actions (src/lib/clinic/tracking-actions.ts),
 * the same pass-through as bridge.ts: plain words for "not switched on yet".
 */
import type { Res } from "@/components/clinic/result";
import type { ClinicActionResult } from "@/lib/clinic/actions";
import * as A from "@/lib/clinic/tracking-actions";
import type { ClinicBulkUndoBody } from "@/lib/app-api/contract";
import type { AdminSessionRecordingBody } from "@/lib/app-api/contract-day";
import type { ClinicBulkMarkBody, ClinicCheckOutAllBody, ClinicOnTimeAllBody, ClinicTrackingBody } from "@/lib/clinic/types";

async function pass<T>(p: Promise<ClinicActionResult<T>>): Promise<Res<T>> {
  const r = await p;
  if (r.ok) return { ok: true, data: r.data };
  return { ok: false, code: r.code, error: r.code === "unavailable" ? "Not switched on yet." : r.error, ...(r.reason ? { reason: r.reason } : {}) };
}

export async function setTracking(sessionId: string, body: ClinicTrackingBody) { return pass(A.clinicSetTracking(sessionId, body)); }
export async function bulkMark(sessionId: string, body: ClinicBulkMarkBody | ClinicBulkUndoBody) { return pass(A.clinicBulkMark(sessionId, body)); }
export async function markAllOnTime(sessionId: string, body: ClinicOnTimeAllBody) { return pass(A.clinicMarkAllOnTime(sessionId, body)); }
export async function loadSessionAttendance(cohort?: string, opts?: { from?: string; to?: string; q?: string; kind?: string }) { return pass(A.clinicSessionAttendanceList(cohort ?? null, opts)); }
export async function loadAttendanceCsv(sessionId: string) { return pass(A.clinicAttendanceCsv(sessionId)); }
export async function checkOutAll(sessionId: string, body: ClinicCheckOutAllBody) { return pass(A.clinicCheckOutAll(sessionId, body)); }
export async function giveFullAttendance(sessionId: string, body: ClinicOnTimeAllBody) { return pass(A.clinicGiveFullAttendance(sessionId, body)); }
export async function loadRecording(sessionId: string) { return pass(A.clinicSessionRecording(sessionId)); }
export async function setRecording(sessionId: string, body: AdminSessionRecordingBody) { return pass(A.clinicSetRecording(sessionId, body)); }
