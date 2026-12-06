import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { applyStage, practicalOr404, stageSchema, writePractical, type PracticalWrite } from "@/lib/app-api/lab-practical";

export const runtime = "nodejs";

/** POST /api/app/v1/lab/:id/practical/stage { stage: 3 | 4 }: moving on from Your data and Class data. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, body, limitWrite }): Promise<PracticalWrite> => {
  const { p } = practicalOr404(params.id);
  const input = await body(stageSchema, 500);
  await limitWrite(`app:lab-step:${user.profile.id}`, 60);
  const out = await writePractical(p, (s) => ({ state: applyStage(s, p, input.stage), extra: null }));
  return { v: 1, run: out.run, record: out.record };
});
