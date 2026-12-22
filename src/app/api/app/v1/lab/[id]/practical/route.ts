import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { practicalOr404, practicalView, type PracticalView } from "@/lib/app-api/lab-practical";
import { myLearnState } from "@/lib/app-api/learn-state";
import { ApiFail } from "@/lib/app-api/respond";
import { hiddenLabIds } from "@/lib/lab/marks-server";

export const runtime = "nodejs";

/** GET /api/app/v1/lab/:id/practical: a six-stage practical (the task, fresh trials, the questions without their answers) and this student's run of it. */
export const GET = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, query }): Promise<PracticalView> => {
  const { p, e } = practicalOr404(params.id);
  // A hidden experiment cannot be opened. Saving stays open, so a student who is part way through keeps their work.
  if (user.profile.role !== "admin" && (await hiddenLabIds()).includes(p.id)) throw new ApiFail("not_found", "This experiment is closed for now.");
  return practicalView(p, e, await myLearnState(), { probe: query.get("probe") === "1" });
});
