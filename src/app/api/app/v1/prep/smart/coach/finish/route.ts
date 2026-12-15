import { z } from "zod";
import { smartCoachFinish } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartCoachFinish } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const schema = z.object({ domain: z.string().max(40), run: z.string().min(1).max(4000), receipts: z.array(z.string().max(1000)).min(1).max(60) });

/** POST /api/app/v1/prep/smart/coach/finish { domain, run, receipts }: the session's XP, from the server's own receipts. */
export const POST = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, body, limitWrite }): Promise<SmartCoachFinish> => {
  const b = await body(schema, 80_000);
  await limitWrite(`app:smart:${user.profile.id}`, 240);
  return smartCoachFinish(user.profile, b.domain, b.run, b.receipts);
});
