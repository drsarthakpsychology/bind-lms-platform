import { z } from "zod";
import { smartCheck } from "@/lib/app-api/smart";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { SmartCheck } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const idx = z.number().int().min(0).max(40);
const answer = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("mcq"), option: idx }),
  z.object({ kind: z.literal("tf"), value: z.boolean() }),
  z.object({ kind: z.literal("match"), pairs: z.record(z.string().max(3), idx) }),
  z.object({ kind: z.literal("order"), order: z.array(idx).max(40) }),
  z.object({ kind: z.literal("sort"), placed: z.record(z.string().max(3), z.union([z.literal(0), z.literal(1)])) }),
]);
const schema = z.object({ run: z.string().min(1).max(2000), item: z.string().min(1).max(120), answer, retry: z.boolean().optional() });

/** POST /api/app/v1/prep/smart/play/:lesson/check { run, item, answer }: graded on the server; the answer and why come back now. `retry` from older builds is ignored: the server knows the first check. */
export const POST = appRoute<{ lesson: string }>({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, params, body, limitWrite }): Promise<SmartCheck> => {
  const b = await body(schema, 8000);
  await limitWrite(`app:smart:${user.profile.id}`, 240);
  const r = await smartCheck(user.profile, params.lesson, b.run, b.item, b.answer);
  if (!r) throw new ApiFail("not_found");
  return r;
});
