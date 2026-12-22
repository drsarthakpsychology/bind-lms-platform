import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { withdrawRequest } from "@/lib/course-end/store";

export const runtime = "nodejs";

/** DELETE /api/app/v1/me/requests/:id: cancel an own request that nobody has started on. */
export const DELETE = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitWrite }): Promise<{ withdrawn: true }> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitWrite(`course-requests:${user.profile.id}`, 10);
  return withdrawRequest(clinicDb(), user.profile.id, params.id, Date.now());
});
