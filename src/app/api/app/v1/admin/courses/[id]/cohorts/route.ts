import { loadCourseCohorts } from "@/lib/cohorts/admin-data";
import { ALL_COHORTS, defaultRecordingChoice, liveCohorts } from "@/lib/cohorts/rules";
import type { CourseCohortChoices } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { assertCourse, idOrNotFound } from "../../builder";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/admin/courses/:id/cohorts: who a new recording can be for,
 * exactly as the website's Add lecture form offers it (the course's running
 * cohorts, plus "all" when there are two or more). `choice` is the one picked
 * at the start (the only running cohort), or null when the admin must pick.
 * Empty `cohorts`: nothing to pick. Ask this BEFORE the upload starts.
 */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<CourseCohortChoices> => {
  const id = idOrNotFound(params.id);
  await assertCourse(id);
  const r = await loadCourseCohorts(id);
  if (!r.ready) return { cohorts: [], choice: null, all: null };
  const live = liveCohorts(r.cohorts);
  return { cohorts: live.map((c) => ({ id: c.id, name: c.name })), choice: defaultRecordingChoice(r.cohorts), all: live.length > 1 ? ALL_COHORTS : null };
});
