import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { sessionAttendanceList } from "@/lib/clinic/tracking-admin";
import type { ClinicSessionAttendanceList } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/attendance/sessions?cohort=&from=&to=&q=&kind=: attendance by session, by its title. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicSessionAttendanceList> =>
  sessionAttendanceList(clinicDb(), idOrNull(query.get("cohort")), { from: query.get("from"), to: query.get("to"), q: query.get("q")?.slice(0, 120) ?? null, kind: query.get("kind") }, Date.now()),
);
