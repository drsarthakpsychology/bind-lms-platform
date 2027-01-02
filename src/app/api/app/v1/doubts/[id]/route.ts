import { doubtThread } from "@/lib/app-api/doubts";
import { appRoute } from "@/lib/app-api/route";
import type { DoubtThread } from "@/lib/app-api/contract";
import { readNoticesOfDoubt } from "@/lib/notify/read";

export const runtime = "nodejs";

/** GET /api/app/v1/doubts/:id */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params }): Promise<DoubtThread> => {
  const t = await doubtThread(user.profile, params.id);
  if (user.profile.role !== "admin") await readNoticesOfDoubt(user.profile.id, params.id);
  return t;
});
