import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { attendanceMinSchema, setAttendanceMin } from "@/lib/clinic/attendance-min";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/admin/attendance-min { cohortId, min }: how much attendance a certificate needs in this batch, 0 to 100. Read back with GET /clinic/admin/trackers. */
export const PUT = appRoute({ auth: "superAdmin", sandbox: true }, async ({ user, body, limitWrite }): Promise<{ min: number }> => {
  const b = await body(attendanceMinSchema, 4096);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return setAttendanceMin(clinicDb(), b, user.profile.id, Date.now());
});
