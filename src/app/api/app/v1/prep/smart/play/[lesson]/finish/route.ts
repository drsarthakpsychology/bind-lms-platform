import { z } from "zod";
import { smartFinish } from "@/lib/app-api/smart";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { SmartFinish } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const schema = z.object({ run: z.string().min(1).max(2000), receipts: z.array(z.string().max(1000)).min(1).max(80) });

/** POST /api/app/v1/prep/smart/play/:lesson/finish { run, receipts }: stars, XP, streak and badges, paid from the server's receipts. */
export const POST = appRoute<{ lesson: string }>({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, params, body, limitWrite }): Promise<SmartFinish> => {
  const b = await body(schema, 100_000);
  await limitWrite(`app:smart:${user.profile.id}`, 240);
  const r = await smartFinish(user.profile, params.lesson, b.run, b.receipts);
  if (!r) throw new ApiFail("not_found");
  return r;
});
