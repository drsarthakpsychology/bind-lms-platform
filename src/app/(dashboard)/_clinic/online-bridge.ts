"use server";

/**
 * The website's door to the online attendance actions (src/lib/clinic/online-actions.ts),
 * the same pass-through as bridge.ts: plain words for "not switched on yet".
 */
import type { Res } from "@/components/clinic/result";
import type { ClinicActionResult } from "@/lib/clinic/actions";
import * as A from "@/lib/clinic/online-actions";
import type { ClinicOnlineAssignBody, ClinicOnlineDecideBody, ClinicOnlineRequestBody } from "@/lib/clinic/types";

async function pass<T>(p: Promise<ClinicActionResult<T>>): Promise<Res<T>> {
  const r = await p;
  if (r.ok) return { ok: true, data: r.data };
  return { ok: false, code: r.code, error: r.code === "unavailable" ? "Online attendance is not switched on yet." : r.error };
}

export async function loadMyOnline() { return pass(A.clinicMyOnline()); }
export async function requestOnline(body: ClinicOnlineRequestBody) { return pass(A.clinicRequestOnline(body)); }
export async function withdrawOnline(id: string) { return pass(A.clinicWithdrawOnline(id)); }
export async function loadOnlineQueue(cohort: string | undefined, status: string) { return pass(A.clinicOnlineQueue(cohort ?? null, status)); }
export async function decideOnline(body: ClinicOnlineDecideBody) { return pass(A.clinicDecideOnline(body)); }
export async function loadOnlineAssign(cohort: string | undefined, from?: string, to?: string) { return pass(A.clinicOnlineAssignOptions(cohort ?? null, from ?? null, to ?? null)); }
export async function assignOnline(body: ClinicOnlineAssignBody) { return pass(A.clinicAssignOnline(body)); }
export async function undoOnline(batchId: string) { return pass(A.clinicUndoOnline({ batchId })); }
