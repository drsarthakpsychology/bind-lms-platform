import type { ThisWeek } from "@/lib/app-api/contract-practise-admin";
import { appRoute } from "@/lib/app-api/route";
import { loadThisWeek } from "@/lib/people/this-week";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/this-week?back=0 : how the week went, the website's page. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ThisWeek> => loadThisWeek(Number(query.get("back") ?? 0)));
