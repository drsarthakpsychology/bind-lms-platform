"use server";

import { requireStudentApi } from "@/lib/auth/api-guard";
import { CLINICS } from "@/lib/practice/clinic";
import { clinicExpertOf, type ClinicExpert } from "@/lib/practice/clinic-split";

/**
 * The expert's side of one Two-minute clinic case (the differential, the
 * next question, the lesson), asked for when the student compares or the
 * clock runs out. The page itself carries only the one-liners, so the bank
 * of answers never sits in the browser. Nothing here is scored: the answer
 * history and the streak are written as before.
 */
export async function loadClinicExpert(id: string): Promise<ClinicExpert | null> {
  const access = await requireStudentApi({ path: "/practice/two-minute-clinic", flag: "two_minute_clinic" });
  if (!access.ok) return null;
  if (typeof id !== "string" || id.length > 50) return null;
  const c = CLINICS.find((x) => x.id === id);
  return c ? clinicExpertOf(c) : null;
}
