import type { CrmWeek } from "@/lib/app-api/contract-crm";
import { appRoute } from "@/lib/app-api/route";
import { loadCrmWeek } from "@/lib/crm/week";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 60;

/** GET ?back=: the numbers of a week, from Monday. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<CrmWeek> => loadCrmWeek(createAdminClient(), Number(query.get("back") ?? 0)));
