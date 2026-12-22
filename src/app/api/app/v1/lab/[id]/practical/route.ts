import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { practicalOr404, practicalView, type PracticalView } from "@/lib/app-api/lab-practical";
import { myLearnState } from "@/lib/app-api/learn-state";

export const runtime = "nodejs";

/** GET /api/app/v1/lab/:id/practical: a six-stage practical (the task, fresh trials, the questions without their answers) and this student's run of it. */
export const GET = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ params, query }): Promise<PracticalView> => {
  const { p, e } = practicalOr404(params.id);
  return practicalView(p, e, await myLearnState(), { probe: query.get("probe") === "1" });
});
