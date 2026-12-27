import { medicinePage } from "@/lib/app-api/library";
import { appRoute } from "@/lib/app-api/route";
import type { MedicinePage } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

const MOST = 20;

/** GET /api/app/v1/library/medicines/pages?ids=a,b : up to 20 whole medicine pages at once, for the copy on the phone. Unknown ids are left out. */
export const GET = appRoute({ auth: "bearer", gates: { path: "/practice/medicines" } }, async ({ query }): Promise<{ v: 1; pages: MedicinePage[] }> => {
  const ids = [...new Set((query.get("ids") ?? "").split(",").map((x) => x.trim()).filter(Boolean))].slice(0, MOST);
  const pages = await Promise.all(ids.map((id) => medicinePage(id)));
  return { v: 1, pages: pages.filter((p): p is MedicinePage => p !== null) };
});
