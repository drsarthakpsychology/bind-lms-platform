import { z } from "zod";
import { setDailyGoal, smartQuizzes } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartQuizzes } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const GATE = { path: "/prep", flag: "learn" } as const;

/** GET /api/app/v1/prep/smart/quizzes: the quiz path, badges and daily goal (the website's /prep/smart/quizzes). */
export const GET = appRoute({ auth: "bearer", gates: GATE }, async (): Promise<SmartQuizzes> => smartQuizzes());

const schema = z.object({ dailyGoal: z.number().int() });

/** PUT /api/app/v1/prep/smart/quizzes { dailyGoal }: change the daily goal. */
export const PUT = appRoute({ auth: "bearer", gates: GATE }, async ({ user, body, limitWrite }): Promise<SmartQuizzes> => {
  const b = await body(schema, 1000);
  await limitWrite(`app:smart:${user.profile.id}`, 240);
  return setDailyGoal(b.dailyGoal);
});
