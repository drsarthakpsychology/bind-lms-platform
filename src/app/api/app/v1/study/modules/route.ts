import { myLearnState } from "@/lib/app-api/learn-state";
import { studyHome } from "@/lib/app-api/study";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { StudyHome } from "@/lib/app-api/contract";

import { loadPoints, myStreak } from "@/lib/points/data";

export const runtime = "nodejs";

/** GET /api/app/v1/study/modules: every module with its status, and the one next step. */
export const GET = appRoute({ auth: "bearer", gates: GATES.study }, async ({ user }): Promise<StudyHome> => {
  // Class and OPD days for the streak: started now, so they are not waited for after the study state.
  void loadPoints().catch(() => undefined);
  const state = await myLearnState();
  return studyHome(state, undefined, (await myStreak(user.profile.id, state)).days);
});
