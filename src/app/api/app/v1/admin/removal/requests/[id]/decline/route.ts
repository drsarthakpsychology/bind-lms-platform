import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { declineDeletionRequest, type RemovalDb } from "@/lib/people/removal";
import { answer } from "../../../outcome";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/removal/requests/:id/decline: keep the account and close the request (Super Admin only). With { reason } the student gets it as a notice and an email. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { reason } = await body(z.object({ reason: z.string().trim().max(1000).optional() }), 4096);
  await limitWrite(`app:remove:${user.profile.id}`, 30);
  return answer(await declineDeletionRequest(createAdminClient() as unknown as RemovalDb, user.profile, params.id, new Date(), reason || null), { declined: true });
});
