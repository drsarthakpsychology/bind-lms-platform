import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { teamReplySchema } from "@/lib/clinic/team-schemas";
import { adminReply } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/admin/team-updates/[id]/replies: the admin answers one student, or the whole team. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true, once: true }, async ({ user, params, body }) => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await adminReply(clinicDb(), user.profile.id, params.id, await body(teamReplySchema), Date.now());
  return { done: true };
});
