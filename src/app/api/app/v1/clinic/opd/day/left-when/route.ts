import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { answerLeftWhen, leftWhenSchema } from "@/lib/clinic/day-life";
import type { ClinicOpdDayAnswer } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST { date, clientId, leftAt } or { date, clientId, notThere: true }: the answer to "When did you leave?". */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicOpdDayAnswer> => {
  const b = await body(leftWhenSchema, 1024);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return answerLeftWhen(clinicDb(), user.profile.id, b, Date.now());
});
