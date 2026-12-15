import { smartRevise } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartRevise } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/smart/revise: what to revisit today (the website's /prep/smart/revise). */
export const GET = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user }): Promise<SmartRevise> => smartRevise(user.profile));
