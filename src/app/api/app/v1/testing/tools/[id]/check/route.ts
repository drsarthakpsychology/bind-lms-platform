import { appRoute } from "@/lib/app-api/route";
import { adminSchema, orNotFound, TESTING_APP_GATE } from "@/lib/app-api/testing";
import { markAdministration } from "@/lib/testing/server";
import type { StepResult } from "@/lib/testing/types";

export const runtime = "nodejs";

/** POST /api/app/v1/testing/tools/:id/check { answers }: the "what would you do" checks, marked on the server. The first try is kept. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [TESTING_APP_GATE] }, async ({ user, params, body, limitWrite }): Promise<StepResult> => {
  const input = await body(adminSchema, 8_000);
  await limitWrite(`app:testing:${user.profile.id}`, 40);
  return orNotFound(await markAdministration(user.profile.id, String(params.id ?? ""), input.answers));
});
