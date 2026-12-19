import { z } from "zod";
import { submitLinkAssignment } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { afterSubmit, openAssignment } from "@/lib/app-api/assignments";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { SubmitResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ link: z.string().trim().min(1).max(2000), clientId: clientKey });

/**
 * POST /api/app/v1/assignments/:id/link: send (or change) the post link of a
 * LinkedIn, external link or custom task. The link is checked on the server
 * (src/lib/course/post-link.ts). A clear post link is never opened; a short
 * link is followed under a strict policy (src/lib/course/post-link-resolve.ts).
 */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer", gates: GATES.lectures }, async ({ req, user, params, body, limitWrite }): Promise<SubmitResult> => {
  const input = await body(schema, 8_000);
  await limitWrite(`app:submit:${user.profile.id}`, 20);
  return once({ req, key: input.clientId, userId: user.profile.id, scope: `assignment-link:${params.assignmentId}`, input }, async () => {
    await openAssignment(user.profile, params.assignmentId);
    const r = await submitLinkAssignment(params.assignmentId, input.link);
    return afterSubmit(user.profile, params.assignmentId, r.error);
  });
});
