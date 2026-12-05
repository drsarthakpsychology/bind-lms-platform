import { writeLearnState } from "@/lib/learn/save-state";
import { loadHistory } from "@/lib/history/server";
import { asContractState, myLearnState } from "@/lib/app-api/learn-state";
import { findCheckpoint, findModule, gradeCheckpoint } from "@/lib/app-api/study";
import { inOrder } from "@/lib/app-api/settle";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute, GATES } from "@/lib/app-api/route";
import { picksSchema } from "@/lib/app-api/schemas";
import type { CheckpointResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * POST /api/app/v1/study/modules/:moduleId/checkpoints/:n/answers: graded here, from the picks only.
 *
 * The rate limit, the stored progress and this student's checkpoint history
 * are read together; then the answers and the score are saved together, and
 * the reply carries the state just saved (no read after the save).
 */
export const POST = appRoute<{ moduleId: string; n: string }>({ auth: "bearer", gates: GATES.study }, async ({ user, params, body, limitWrite }): Promise<CheckpointResult> => {
  const { picks } = await body(picksSchema, 64_000);
  const m = findModule(params.moduleId);
  const cp = m && findCheckpoint(m, params.n);
  // The same answers as before, in the same order: rate limit first, then not found, then the reads.
  const [, state, history] = await inOrder([
    limitWrite(`app:grade:${user.profile.id}`, 30),
    m && cp ? myLearnState() : Promise.reject(new ApiFail("not_found")),
    m && cp ? loadHistory(user.profile.id, "study-check") : Promise.resolve(null),
  ] as const);
  if (!m || !cp || !history) throw new ApiFail("not_found");
  const r = await gradeCheckpoint(user.profile.id, m, cp, picks, state, writeLearnState, undefined, { history });
  const { saved: _saved, state: stored, ...result } = r;
  void _saved;
  return { ...result, state: asContractState(stored ?? (await myLearnState())) };
});
