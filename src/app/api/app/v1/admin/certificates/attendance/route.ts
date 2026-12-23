import { z } from "zod";
import { appRoute } from "@/lib/app-api/route";
import { certAttendance } from "@/lib/clinic/certificate-attendance";
import { clinicDb } from "@/lib/clinic/db";
import type { CertAttendance } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";
export const maxDuration = 60;

const schema = z.object({ userIds: z.array(z.string().uuid()).min(1).max(500), cohortId: z.string().uuid().nullish() }).strict();

/** POST /api/app/v1/admin/certificates/attendance { userIds, cohortId? }: each student's attendance, and what their batch needs, to warn before a certificate is given. Changes nothing. */
export const POST = appRoute({ auth: "admin" }, async ({ user, body, limitFast }): Promise<CertAttendance> => {
  const { userIds, cohortId } = await body(schema, 64 * 1024);
  limitFast(`app:certattendance:${user.profile.id}`, 30);
  return certAttendance(clinicDb(), userIds, Date.now(), cohortId ?? null);
});
