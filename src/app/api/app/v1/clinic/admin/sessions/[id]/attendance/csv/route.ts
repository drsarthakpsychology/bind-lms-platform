import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { attendanceCsvFor } from "@/lib/clinic/tracking-admin";
import type { ClinicAttendanceCsv } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/sessions/:id/attendance/csv: { filename, csv } for a spreadsheet. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<ClinicAttendanceCsv> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  return attendanceCsvFor(clinicDb(), params.id, Date.now());
});
