import { z } from "zod";
import { markAllNotificationsRead } from "@/app/(dashboard)/notifications/actions";
import { appRoute, GATES } from "@/lib/app-api/route";
import type { ReadAllResult } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/notifications/read-all: the website's markAllNotificationsRead. */
export const POST = appRoute({ auth: "bearer", gates: GATES.notifications }, async ({ user, body, limitWrite }): Promise<ReadAllResult> => {
  await limitWrite(`app:readall:${user.profile.id}`, 30);
  // `until`: only what was there when it was pressed, so a send that arrives late never hides a newer notice.
  const { until } = await body(z.object({ until: z.string().datetime({ offset: true }).optional() }), 1_000);
  await markAllNotificationsRead(until);
  return { unread: 0 };
});
