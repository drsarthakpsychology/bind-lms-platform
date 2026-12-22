import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { adminRemove } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** DELETE /api/app/v1/clinic/admin/team-updates/[id]: remove a lead's update (students stop seeing it). */
export const DELETE = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params }) => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await adminRemove(clinicDb(), user.profile.id, "update", params.id, Date.now());
  return { done: true };
});
