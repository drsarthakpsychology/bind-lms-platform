import { smartPlay } from "@/lib/app-api/smart";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { SmartPlay } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/smart/play/:lesson (or "review"): the questions, with no answer key. */
export const GET = appRoute<{ lesson: string }>({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, params }): Promise<SmartPlay> => {
  const r = await smartPlay(user.profile, params.lesson);
  if (!r) throw new ApiFail("not_found");
  return r;
});
