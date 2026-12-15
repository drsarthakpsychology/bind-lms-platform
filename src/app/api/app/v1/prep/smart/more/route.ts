import { smartMore } from "@/lib/app-api/smart";
import { appRoute } from "@/lib/app-api/route";
import type { SmartMore } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/smart/more: what the other Smart practice parts hold today (revise, coach, quiz path). */
export const GET = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user }): Promise<SmartMore> => smartMore(user.profile));
