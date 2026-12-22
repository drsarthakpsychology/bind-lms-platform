import { isSuperAdmin } from "@/lib/auth/guards";
import { appRoute } from "@/lib/app-api/route";
import type { AdminCourseRequests } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { adminRequests } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/course-requests: letters, printed certificates and data copies students asked for. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminCourseRequests> => adminRequests(clinicDb(), { canWrite: isSuperAdmin(user.profile) }, Date.now()));
