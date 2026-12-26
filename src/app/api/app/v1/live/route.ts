import { onError } from "@/lib/app-api/route";
import { okTagged } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { liveUser } from "@/lib/live/app-user";
import { liveNumber } from "@/lib/live/number";

export const runtime = "nodejs";

/** GET /api/app/v1/live (?cohort= for an admin): one number that moves with every change that concerns me. Asked every few seconds, so it does not use appRoute. */
export async function GET(req: Request): Promise<Response> {
  try {
    const who = await liveUser(req);
    const cohort = new URL(req.url).searchParams.get("cohort");
    return okTagged(req, await liveNumber(who, cohort && isUuid(cohort) ? cohort : null));
  } catch (e) {
    return onError(e, "GET /live");
  }
}
