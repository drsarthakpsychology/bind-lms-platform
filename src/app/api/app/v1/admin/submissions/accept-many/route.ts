import { z } from "zod";
import { acceptMany } from "@/app/(dashboard)/admin/submissions/actions";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AcceptManyResult } from "@/lib/app-api/contract-practise-admin";
import { reviewFail } from "../review-fail";

export const runtime = "nodejs";

const schema = z.object({ ids: z.array(uuid).min(1).max(200) });

/** POST /api/app/v1/admin/submissions/accept-many {ids}: Accept all ticked; those that changed meanwhile are counted, not accepted (super admin only). */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<AcceptManyResult> => {
  const { ids } = await body(schema, 16_000);
  await limitWrite(`app:review:${user.profile.id}`, 120);
  const r = await acceptMany(ids);
  if (r.error) throw reviewFail(r.error);
  return { accepted: r.accepted, changed: r.changed };
});
