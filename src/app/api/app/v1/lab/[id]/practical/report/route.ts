import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { applyReport, practicalOr404, reportSchema, writePractical, type ReportCheckOut } from "@/lib/app-api/lab-practical";
import { saveProgress } from "@/lib/lab/runs-server";

export const runtime = "nodejs";

/** POST /api/app/v1/lab/:id/practical/report { text }: the lab report, checked here against the rubric. An empty report earns nothing. */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, body, limitWrite }): Promise<ReportCheckOut> => {
  const { p } = practicalOr404(params.id);
  const input = await body(reportSchema, 90_000);
  await limitWrite(`app:lab:${user.profile.id}`, 30);
  const out = await writePractical(p, (s, today) => {
    const r = applyReport(s, p, input.text, today);
    return { state: r.state, extra: r.grade };
  });
  const grade = out.extra;
  if (out.run.runId) await saveProgress(user.profile.id, out.run.runId, { report: { met: grade.met, total: grade.total, text: input.text } }).catch(() => undefined);
  return { v: 1, grade, run: out.run, record: out.record };
});
