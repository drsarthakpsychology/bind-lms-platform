import { z } from "zod";
import { acceptSubmission } from "@/app/(dashboard)/admin/submissions/actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { TaskReviewResult } from "@/lib/app-api/contract-practise-admin";
import { reviewFail } from "../../review-fail";

export const runtime = "nodejs";

const schema = z.object({ marks: z.number().int().min(0).max(1000).nullable().optional(), feedback: z.string().max(2000).nullable().optional() });

/** POST /api/app/v1/admin/submissions/:id/accept {marks?, feedback?}: the website's Accept (super admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }): Promise<TaskReviewResult> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { marks, feedback } = await body(schema, 8_000);
  await limitWrite(`app:review:${user.profile.id}`, 120);
  const r = await acceptSubmission(params.id, { marks: marks ?? null, feedback: feedback ?? null });
  if (r.error) throw reviewFail(r.error);
  return { status: "approved" };
});
