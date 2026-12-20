import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { listPapers } from "@/lib/clinic/papers/review";
import type { ClinicOpdAdminPapers } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/**
 * GET /api/app/v1/clinic/admin/opd/papers?cohort=&student=&q=&from=&to=&state=&kind=&cursor= :
 * case papers and papers still missing. state: missing, late, waiting, accepted, redo.
 * Super Admin, or a View Admin with "opd.papers.review".
 */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicOpdAdminPapers> =>
  listPapers(
    clinicDb(),
    user.profile,
    {
      cohort: idOrNull(query.get("cohort")),
      student: idOrNull(query.get("student")),
      q: query.get("q")?.slice(0, 80) ?? null,
      from: query.get("from"),
      to: query.get("to"),
      state: query.get("state") || null,
      kind: query.get("kind"),
      cursor: query.get("cursor"),
    },
    Date.now(),
  ),
);
