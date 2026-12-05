import { after } from "next/server";
import { submitModuleTest } from "@/app/(dashboard)/study/actions";
import { writeLearnState } from "@/lib/learn/save-state";
import { istToday, recordTest } from "@/lib/learn/engine";
import { recordHistory } from "@/lib/history/server";
import { myLearnState } from "@/lib/app-api/learn-state";
import { findModule, moduleTestReview, testResult } from "@/lib/app-api/study";
import { inOrder } from "@/lib/app-api/settle";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute, GATES } from "@/lib/app-api/route";
import { picksSchema } from "@/lib/app-api/schemas";
import type { ModuleTestResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** Run after the reply has gone out (else in the background): nothing in the reply waits for it. */
function later(task: () => Promise<unknown>) {
  try {
    after(task);
  } catch {
    void task().catch(() => {});
  }
}

/**
 * POST /api/app/v1/study/modules/:moduleId/test: the website's
 * submitModuleTest grades the picks and stores the result. The points for the
 * attempt (which the website's browser adds itself) are added through
 * the same save as the website's saveLearnState, which clamps them and keeps the server-graded result.
 *
 * The rate limit and the progress before the test are read together; the
 * answer history ("module-test") is written after the reply, and the reply
 * carries the state just saved (no read after the save).
 */
export const POST = appRoute<{ moduleId: string }>({ auth: "bearer", gates: GATES.study }, async ({ user, params, body, limitWrite }): Promise<ModuleTestResult> => {
  const { picks } = await body(picksSchema, 64_000);
  const m = findModule(params.moduleId);
  const { section, review } = m ? moduleTestReview(m, picks) : { section: null, review: [] };
  const [, before] = await inOrder([limitWrite(`app:grade:${user.profile.id}`, 30), m && section ? myLearnState() : Promise.reject(new ApiFail("not_found"))] as const);
  if (!m || !section) throw new ApiFail("not_found");
  const r = await submitModuleTest(m.id, picks);
  if (!r.ok || r.total === undefined || r.right === undefined) throw new ApiFail("server_error", "Couldn't grade the test. Try again.");
  // The answer history the website's test runner keeps ("module-test"): only the order of later practice reads it.
  const userId = user.profile.id;
  later(() => recordHistory(userId, "module-test", review.map((q) => ({ item: q.key, correct: q.correct }))));
  // Then the attempt's points.
  const saved = await writeLearnState(recordTest(before, m.id, r.right, r.total, istToday()));
  return testResult(m, r.right, r.total, review, saved.ok && saved.state ? saved.state : await myLearnState());
});
