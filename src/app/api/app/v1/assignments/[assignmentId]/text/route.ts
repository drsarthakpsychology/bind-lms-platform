import { z } from "zod";
import { submitTextAssignment } from "@/app/(dashboard)/courses/[courseId]/lessons/[lessonId]/actions";
import { afterSubmit, openAssignment } from "@/lib/app-api/assignments";
import { patientFail } from "@/lib/app-api/patient";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { SubmitResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ text: z.string().trim().min(1).max(50_000), clientId: clientKey, falseAlarm: z.boolean().optional() });

/** POST /api/app/v1/assignments/:id/text: the website's submitTextAssignment. */
export const POST = appRoute<{ assignmentId: string }>({ auth: "bearer", gates: GATES.lectures }, async ({ req, user, params, body, limitWrite }): Promise<SubmitResult> => {
  const input = await body(schema, 220_000);
  await limitWrite(`app:submit:${user.profile.id}`, 20);
  return once({ req, key: input.clientId, userId: user.profile.id, scope: `assignment-text:${params.assignmentId}`, input }, async () => {
    await openAssignment(user.profile, params.assignmentId);
    const form = new FormData();
    form.set("textContent", input.text);
    if (input.falseAlarm) form.set("falseAlarm", "1");
    const r = await submitTextAssignment(params.assignmentId, { error: null }, form);
    if (r.patient) throw patientFail(r.patient);
    return afterSubmit(user.profile, params.assignmentId, r.error);
  });
});
