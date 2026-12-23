import { revalidateTag } from "next/cache";
import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { PointsBoard } from "@/lib/app-api/contract-practise-admin";
import { loadMyPoints, setHideName } from "@/lib/points/view";

export const runtime = "nodejs";

const gates = { path: "/leaderboard" };

/** GET /api/app/v1/leaderboards/points: the one leaderboard, my two numbers and my days in a row. */
export const GET = appRoute({ auth: "bearer", gates }, async ({ user }): Promise<PointsBoard> => loadMyPoints(user.profile.id));

/** PUT { hideName }: whether others see my name. */
export const PUT = appRoute({ auth: "bearer", gates }, async ({ user, body, limitWrite }): Promise<{ hidden: boolean }> => {
  const { hideName } = await body(z.object({ hideName: z.boolean() }).strict(), 256);
  await limitWrite(`app:points:${user.profile.id}`, 30);
  if (!(await setHideName(user.profile.id, hideName))) throw new ApiFail("unavailable", "Not saved. Please try again later.");
  revalidateTag("points-people", { expire: 0 });
  return { hidden: hideName };
});
