import { adminLabList } from "@/lib/app-api/admin-lab";
import { appRoute } from "@/lib/app-api/route";
import type { AdminLabList } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/lab?q=&cohort=&exp=&cursor=: 200 rows a page; who has done each Lab practical (the website's /admin/lab). Any admin, view-only too. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<AdminLabList> =>
  adminLabList({ q: query.get("q") ?? undefined, cohort: query.get("cohort") ?? undefined, exp: query.get("exp") ?? undefined, cursor: query.get("cursor") }),
);
