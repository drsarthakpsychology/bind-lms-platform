import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { board } from "@/lib/clinic/engine/ops";
import type { ClinicOpdBoard } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/opd/board?cohort=&list=&q=&sort=: every student of the cohort in the eight OPD lists, free seats, days to fix by hand, rules, last run, a waiting proposal. */
export const GET = appRoute({ auth: "admin" }, async ({ user, query }): Promise<ClinicOpdBoard> =>
  board(clinicDb(), user.profile, idOrNull(query.get("cohort")), { list: query.get("list"), q: query.get("q")?.slice(0, 100) ?? null, sort: query.get("sort") }, Date.now()),
);
