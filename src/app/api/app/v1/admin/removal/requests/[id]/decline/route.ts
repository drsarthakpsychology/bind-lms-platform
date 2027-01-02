import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/server";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { DECLINE_REASON_MAX, declineDeletionRequest, type RemovalDb } from "@/lib/people/removal";
import { answer } from "../../../outcome";

export const runtime = "nodejs";

/** An older app sends no reason: the student still gets the kind default words. */
const schema = z.object({ reason: z.string().trim().max(DECLINE_REASON_MAX).optional() });

/** POST /api/app/v1/admin/removal/requests/:id/decline: keep the account and close the request, telling the student why (Super Admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { reason } = await body(schema);
  await limitWrite(`app:remove:${user.profile.id}`, 30);
  return answer(await declineDeletionRequest(createAdminClient() as unknown as RemovalDb, user.profile, params.id, { reason }), { declined: true });
});
