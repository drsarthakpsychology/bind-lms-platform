import type { AdminScheduledMessages } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";
import { listScheduled } from "@/lib/notify/scheduled";

export const runtime = "nodejs";

/** GET: messages that wait for tomorrow at 9, and any that could not go. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AdminScheduledMessages> => listScheduled());
