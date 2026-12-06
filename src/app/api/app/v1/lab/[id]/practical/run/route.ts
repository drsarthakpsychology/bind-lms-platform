import { appRoute } from "@/lib/app-api/route";
import { LAB_GATE } from "@/lib/app-api/lab";
import { applyPracticalRun, cleanAppRun, practicalOr404, practicalRunSchema, writePractical, type PracticalWrite } from "@/lib/app-api/lab-practical";
import { saveRun } from "@/lib/lab/runs-server";

export const runtime = "nodejs";

/**
 * POST /api/app/v1/lab/:id/practical/run { run }: one finished run. The
 * summary is worked out here from the trials (sample data is made here), the
 * run is recorded as on the website and kept in lab_runs when that table exists.
 */
export const POST = appRoute<{ id: string }>({ auth: "bearer", gates: [LAB_GATE] }, async ({ user, params, body, limitWrite }): Promise<PracticalWrite> => {
  const { p } = practicalOr404(params.id);
  const input = await body(practicalRunSchema, 64_000);
  await limitWrite(`app:lab:${user.profile.id}`, 30);
  const run = cleanAppRun(p, input.run);
  const out = await writePractical(p, (s, today) => ({ state: applyPracticalRun(s, p, run, today), extra: null }));
  // Fails open: until the table exists the learn state above is the record.
  await saveRun(user.profile.id, { ...run, variant: run.variant ?? undefined }).catch(() => undefined);
  return { v: 1, run: out.run, record: out.record };
});
