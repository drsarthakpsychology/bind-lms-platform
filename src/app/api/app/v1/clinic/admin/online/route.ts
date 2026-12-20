import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { idOrNull } from "@/lib/clinic/schemas";
import { onlineQueue } from "@/lib/clinic/online-store";
import type { ClinicOnlineQueue } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/admin/online?cohort=&status=pending|approved|declined|all: online attendance requests (any admin). */
export const GET = appRoute({ auth: "admin" }, async ({ query }): Promise<ClinicOnlineQueue> => onlineQueue(clinicDb(), idOrNull(query.get("cohort")), query.get("status"), Date.now()));
