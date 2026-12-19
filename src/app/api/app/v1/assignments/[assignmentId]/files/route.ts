import { z } from "zod";
import { submitWithFiles } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { afterSubmit, openAssignment } from "@/lib/app-api/assignments";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { SubmitResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({
  note: z.string().max(5000).optional(),
  files: z.array(z.object({ path: z.string().min(1).max(500), name: z.string().min(1).max(255) })).max(50),
  clientId: clientKey,
});

/** POST /api/app/v1/assignments/:id/files: hand in with uploaded files (the website's submitWithFiles; only the student's own uploads are accepted). */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer", gates: GATES.lectures }, async ({ req, user, params, body, limitWrite }): Promise<SubmitResult> => {
  const input = await body(schema, 64_000);
  await limitWrite(`app:submit:${user.profile.id}`, 20);
  // A repeat of the same send (double tap, or a retry after a lost answer) gets the first answer.
  return once({ req, key: input.clientId, userId: user.profile.id, scope: `assignment-files:${params.assignmentId}`, input }, async () => {
    await openAssignment(user.profile, params.assignmentId);
    const r = await submitWithFiles(params.assignmentId, input.note ?? "", input.files);
    return afterSubmit(user.profile, params.assignmentId, r.error);
  });
});
