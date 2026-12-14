import { loadTaskRoster } from "@/lib/admin/task-roster";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AdminTaskRoster } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/submissions/roster?lesson=<id>&page&pageSize : the students a lecture's task is for (who can watch it now), paged. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<AdminTaskRoster> => {
  const lesson = query.get("lesson");
  if (!uuid.safeParse(lesson).success) throw new ApiFail("bad_request", "Choose a lecture.");
  const r = await loadTaskRoster(lesson!, { page: Number(query.get("page")) || 1, pageSize: Number(query.get("pageSize")) || 50 });
  return { v: 1, ...r };
});
