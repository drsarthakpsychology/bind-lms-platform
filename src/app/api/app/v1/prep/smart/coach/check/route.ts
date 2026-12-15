import { z } from "zod";
import { smartCoachCheck } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartCoachCheck } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const schema = z.object({ ticket: z.string().min(1).max(4000), pick: z.string().max(10).nullish(), typed: z.string().max(200).nullish() });

/** POST /api/app/v1/prep/smart/coach/check { ticket, pick?, typed? }: graded here; the coach record is saved. */
export const POST = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, body, limitWrite }): Promise<SmartCoachCheck> => {
  const b = await body(schema, 8000);
  await limitWrite(`app:smart:${user.profile.id}`, 240);
  return smartCoachCheck(user.profile, b.ticket, b.pick ?? null, b.typed ?? null);
});
