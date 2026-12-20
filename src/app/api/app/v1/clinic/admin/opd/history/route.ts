import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { history } from "@/lib/clinic/engine/ops";
import type { ClinicOpdHistory } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const ENTITIES = new Set(["assignment", "student", "case", "paper", "rule", "cohort", "run", "email"]);

/** GET /api/app/v1/clinic/admin/opd/history?cohort=&user=&entity=&cursor=: newest first, 50 a page. */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOpdHistory> => {
  const entity = query.get("entity");
  const cursor = query.get("cursor");
  return history(clinicDb(), idOrNull(query.get("cohort")), {
    userId: idOrNull(query.get("user")),
    entity: entity && ENTITIES.has(entity) ? entity : null,
    cursor: cursor && !Number.isNaN(Date.parse(cursor)) ? cursor : null,
  });
});
