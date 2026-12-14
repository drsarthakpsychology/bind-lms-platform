import { isSuperAdmin } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { lessonsList, type AdminLessons } from "@/lib/app-api/admin-ops";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/lessons: every course with its lessons, each with its go-live status (the website's course builder). */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<AdminLessons> => lessonsList(createAdminClient(), isSuperAdmin(user.profile)));
