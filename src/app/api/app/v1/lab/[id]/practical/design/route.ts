import { saveProgress } from "@/lib/lab/runs-server";
import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { applyDesign, designSchema, practicalOr404, writePractical, type DesignCheckOut } from "@/lib/app-api/lab-practical";

export const runtime = "nodejs";

/** POST /api/app/v1/lab/:id/practical/design { part, ... }: one part of the experimenter stage, marked here. Only the first answer to a part counts. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, body, limitWrite }): Promise<DesignCheckOut> => {
  const { p } = practicalOr404(params.id);
  const input = await body(designSchema, 4_000);
  await limitWrite(`app:lab-step:${user.profile.id}`, 60);
  const out = await writePractical(p, (s) => {
    const r = applyDesign(s, p, input);
    return { state: r.state, extra: r.reveal };
  });
  // Kept beside the run in lab_runs too, as the website does (fails open).
  if (out.run.design && out.run.runId) await saveProgress(user.profile.id, out.run.runId, { design: out.run.design }).catch(() => undefined);
  return { v: 1, reveal: out.extra, run: out.run };
});
