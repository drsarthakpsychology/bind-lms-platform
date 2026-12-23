import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { CourseLetter } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { getLetter, letterSchema, saveLetter } from "@/lib/course-end/store";

export const runtime = "nodejs";

const idOf = (v: string) => {
  if (!isUuid(v)) throw new ApiFail("not_found");
  return v;
};

/** GET /api/app/v1/admin/course-requests/:id/letter: the saved letter, or a draft made from the student's record. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ params }): Promise<CourseLetter> => getLetter(clinicDb(), idOf(params.id), Date.now()));

/** PUT /api/app/v1/admin/course-requests/:id/letter { body }: keep the admin's wording. Sends nothing. */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<CourseLetter> => {
  const b = await body(letterSchema, 32 * 1024);
  await limitWrite(`course-requests-admin:${user.profile.id}`, 120);
  return saveLetter(clinicDb(), idOf(params.id), b.body, { id: user.profile.id }, Date.now());
});
