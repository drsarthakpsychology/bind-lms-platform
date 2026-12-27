import { loadChanges } from "@/lib/admin/changes";
import type { AdminChanges } from "@/lib/app-api/contract";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** GET ?before=&others=1: what admins changed, newest first, 40 at a time. Super Admin only (names and addresses stand in it). */
export const GET = appRoute({ auth: "superAdmin" }, async ({ user, query }): Promise<AdminChanges> => loadChanges(user.profile.id, { before: query.get("before"), others: query.get("others") === "1" }));
