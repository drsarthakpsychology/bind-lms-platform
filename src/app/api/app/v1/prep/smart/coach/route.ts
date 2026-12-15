import { smartCoach } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartCoach } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/smart/coach?domain=: the intro numbers and a fresh session (the website's /prep/smart/coach). Asks carry sealed tickets, never the answer. */
export const GET = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, query }): Promise<SmartCoach> => smartCoach(user.profile, query.get("domain")));
