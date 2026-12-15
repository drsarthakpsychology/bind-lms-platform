"use server";

import { requireStudentApi } from "@/lib/auth/api-guard";
import { rateLimitWrite } from "@/lib/rate-limit";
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
  // The page's own gates, both needed (a list of gates would pass on either): Clinic detective (learn) and its Two-minute clinic switch.
  const [page, access] = await Promise.all([requireStudentApi({ path: "/practice/detective", flag: "learn" }), requireStudentApi({ path: "/practice/two-minute-clinic", flag: "two_minute_clinic" })]);
  if (!page.ok || !access.ok) return null;
  if (typeof id !== "string" || id.length > 50) return null;
  // Not in a flood (a script could page the whole bank); the same light limit as Exam prep answers.
  if (!(await rateLimitWrite(`clinicexpert:${access.profile.id}`, 120, 60_000))) return null;
  const c = CLINICS.find((x) => x.id === id);
  return c ? clinicExpertOf(c) : null;
}
