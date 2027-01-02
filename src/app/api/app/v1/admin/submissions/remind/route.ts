import { z } from "zod";
import { remindNotSentAction } from "@/app/(dashboard)/admin/submissions/actions";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { RemindResult } from "@/lib/app-api/contract-practise-admin";
import { reviewFail } from "../review-fail";

export const runtime = "nodejs";

const schema = z.object({ lessonId: uuid });

/** POST /api/app/v1/admin/submissions/remind {lessonId}: "Remind those who have not sent", once a day per lecture (super admin only). */
export const POST = appRoute({ auth: "superAdmin", once: true }, async ({ user, body, limitWrite }): Promise<RemindResult> => {
  const { lessonId } = await body(schema, 2_000);
  await limitWrite(`app:remind:${user.profile.id}`, 10);
  const r = await remindNotSentAction(lessonId);
  if (r.error) throw reviewFail(r.error);
  return { sent: r.sent, already: r.already };
});
