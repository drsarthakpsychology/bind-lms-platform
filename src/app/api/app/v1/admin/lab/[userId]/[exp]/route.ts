import { adminLabRecord } from "@/lib/app-api/admin-lab";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { AdminLabRecord } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/lab/:userId/:exp?run=: one student's practical, read only (the website's /admin/lab/:userId/:exp). */
export const GET = appRoute<{ userId: string; exp: string }>({ auth: "admin" }, async ({ params, query }): Promise<AdminLabRecord> => {
  const r = await adminLabRecord(params.userId, params.exp, query.get("run"));
  if (!r) throw new ApiFail("not_found");
  return r;
});
