import { z } from "zod";
import { submitQuizAssignment } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { afterSubmit, openAssignment } from "@/lib/app-api/assignments";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { SubmitQuizResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ answers: z.array(z.number().int().min(0).max(9).nullable()).min(1).max(50), clientId: clientKey });

/**
 * POST /api/app/v1/assignments/:id/quiz: answers to a task quiz, marked on
 * the server. The answer key is never sent before this; the hand-in comes
 * back with `quiz.review` only once no attempt is left.
 */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer", gates: GATES.lectures }, async ({ req, user, params, body, limitWrite }): Promise<SubmitQuizResult> => {
  const input = await body(schema, 4_000);
  await limitWrite(`app:submit:${user.profile.id}`, 20);
  // A quiz attempt is counted: a repeat of the same send must never use up a second attempt.
  return once({ req, key: input.clientId, userId: user.profile.id, scope: `assignment-quiz:${params.assignmentId}`, input }, async () => {
    await openAssignment(user.profile, params.assignmentId);
    const r = await submitQuizAssignment(params.assignmentId, input.answers);
    const saved = await afterSubmit(user.profile, params.assignmentId, r.error);
    return { submission: saved.submission, result: r.result ?? { right: 0, total: 0, marks: null } };
  });
});
