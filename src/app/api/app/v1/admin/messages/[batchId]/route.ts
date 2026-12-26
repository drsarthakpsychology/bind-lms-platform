import type { AdminSentMessage } from "@/lib/app-api/contract";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { sentMessage } from "@/lib/notify/sent-message";

export const runtime = "nodejs";

/** GET: one sent message and the names of who opened it, not opened first. */
export const GET = appRoute<{ batchId: string }>({ auth: "admin" }, async ({ params }): Promise<AdminSentMessage> => {
  if (!uuid.safeParse(params.batchId).success) throw new ApiFail("not_found");
  return sentMessage(params.batchId, Date.now());
});
