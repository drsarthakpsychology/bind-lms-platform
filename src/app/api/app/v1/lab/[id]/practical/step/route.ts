import { saveProgress } from "@/lib/lab/runs-server";
import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { applyStep, practicalOr404, stepSchema, writePractical, type StepCheckOut } from "@/lib/app-api/lab-practical";

export const runtime = "nodejs";

/** POST /api/app/v1/lab/:id/practical/step { step, answer } or { step, hint: true }: one statistics step, checked here. The working comes back only once it is right. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, body, limitWrite }): Promise<StepCheckOut> => {
  const { p } = practicalOr404(params.id);
  const input = await body(stepSchema, 1_000);
  await limitWrite(`app:lab-step:${user.profile.id}`, 60);
  const out = await writePractical(p, (s) => {
    const r = applyStep(s, p, input.step, "hint" in input ? { hint: true } : { answer: input.answer });
    return { state: r.state, extra: r.result };
  });
  // Kept beside the run in lab_runs too, as the website does (fails open).
  if (out.run.stats.score && out.run.runId) await saveProgress(user.profile.id, out.run.runId, { stats: out.run.stats.score }).catch(() => undefined);
  return { v: 1, result: out.extra, run: out.run };
});
