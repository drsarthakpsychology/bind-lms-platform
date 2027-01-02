import { z } from "zod";
import { rejectSubmission } from "@/app/(dashboard)/admin/submissions/actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { TaskReviewResult } from "@/lib/app-api/contract-practise-admin";
import { reviewFail } from "../../review-fail";

export const runtime = "nodejs";

const schema = z.object({ note: z.string().max(2000) });

/** POST /api/app/v1/admin/submissions/:id/reject {note}: Not accepted (final), with a note (super admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }): Promise<TaskReviewResult> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { note } = await body(schema, 8_000);
  await limitWrite(`app:review:${user.profile.id}`, 120);
  const r = await rejectSubmission(params.id, note);
  if (r.error) throw reviewFail(r.error);
  return { status: "rejected" };
});
