import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { classOut, practicalOr404, type ClassOut } from "@/lib/app-api/lab-practical";
import { myLearnState } from "@/lib/app-api/learn-state";
import { classTotals } from "@/lib/lab/runs-server";

export const runtime = "nodejs";

/** GET /api/app/v1/lab/:id/practical/class: class totals (never one student's row), or the labelled sample class until enough students have run it. */
export const GET = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params }): Promise<ClassOut> => {
  const { p } = practicalOr404(params.id);
  const totals = await classTotals(user.profile.id, p.id).catch(() => null);
  return classOut(p, await myLearnState(), totals);
});
