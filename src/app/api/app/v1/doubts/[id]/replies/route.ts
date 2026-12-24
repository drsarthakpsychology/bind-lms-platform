import { z } from "zod";
import { replyToDoubt } from "@/app/(dashboard)/doubts/actions";
import { doubtError, doubtThread } from "@/lib/app-api/doubts";
import { patientFail } from "@/lib/app-api/patient";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { DoubtActionResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ body: z.string().min(1).max(10_000), clientId: clientKey, falseAlarm: z.boolean().optional() });

/** POST /api/app/v1/doubts/:id/replies: the website's replyToDoubt. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: GATES.doubts }, async ({ req, user, params, body }): Promise<DoubtActionResult> => {
  const input = await body(schema, 32_000);
  const thread = async () => ({ thread: await doubtThread(user.profile, params.id) });
  return once({ req, key: input.clientId, userId: user.profile.id, scope: `doubt-reply:${params.id}`, input, rebuild: thread }, async () => {
    const r = await replyToDoubt(params.id, input.body, input.falseAlarm);
    if (r.patient) throw patientFail(r.patient);
    if (r.error) throw doubtError(r.error);
    return thread();
  });
});
