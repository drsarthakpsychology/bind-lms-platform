import { loadNeedHelp } from "@/lib/people/need-help-data";
import { appRoute } from "@/lib/app-api/route";
import type { AdminNeedHelp } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/need-help: the website's "Students who need help" list. */
export const GET = appRoute({ auth: "admin" }, async (): Promise<AdminNeedHelp> => loadNeedHelp());
