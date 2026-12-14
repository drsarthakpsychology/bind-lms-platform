import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { rangeAttendanceCsv } from "@/lib/clinic/attendance-export";
import type { ClinicAttendanceRangeCsv } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/attendance/csv?cohort=&from=&to=: every session between two dates in one spreadsheet. Super Admin only. */
export const GET = appRoute({ auth: "superAdmin" }, async ({ query }): Promise<ClinicAttendanceRangeCsv> =>
  rangeAttendanceCsv(clinicDb(), idOrNull(query.get("cohort")), query.get("from")?.slice(0, 10) ?? null, query.get("to")?.slice(0, 10) ?? null, Date.now()),
);
