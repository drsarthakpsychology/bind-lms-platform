import { z } from "zod";
import { adminHideDoubt } from "@/app/(dashboard)/doubts/actions";
import { tellHidden } from "@/lib/notify/hidden-doubt";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

const schema = z.object({ hidden: z.boolean(), reason: z.string().trim().max(300).optional() });

/** POST /api/app/v1/admin/doubts/:id/hide: hide or show a post (the website's adminHideDoubt; super admin only). With a reason the writer is told kindly and open reports about it are closed. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { hidden, reason } = await body(schema, 2048);
  const r = await adminHideDoubt(params.id, hidden);
  if (r.error) throw new ApiFail(r.error === "Not authorized." ? "forbidden" : "server_error", r.error);
  const told = hidden && reason ? await tellHidden(params.id, reason, user.profile.id) : false;
  return { hidden, told };
});
