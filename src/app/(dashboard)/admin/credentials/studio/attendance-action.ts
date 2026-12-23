"use server";

import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";
import { requireAdmin } from "@/lib/auth/guards";
import { certAttendance } from "@/lib/clinic/certificate-attendance";
import { clinicDb } from "@/lib/clinic/db";

/** Attendance of the students picked for a certificate (admins only; `cohortId`: the batch the certificate is for; reads, changes nothing). Null when it could not be read. */
export async function certificateAttendance(userIds: unknown, cohortId: unknown = null): Promise<CertAttendance | null> {
  if (!(await requireAdmin()) || !Array.isArray(userIds)) return null;
  const ids = userIds.filter((x): x is string => typeof x === "string" && /^[0-9a-f-]{36}$/i.test(x)).slice(0, 500);
  const cohort = typeof cohortId === "string" && /^[0-9a-f-]{36}$/i.test(cohortId) ? cohortId : null;
  try {
    return await certAttendance(clinicDb(), ids, Date.now(), cohort);
  } catch (e) {
    console.error("certificate attendance:", e instanceof Error ? e.message : e);
    return null;
  }
}
