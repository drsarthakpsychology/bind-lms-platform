import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isDate } from "@/lib/clinic/time";
import { myOpdInfo } from "@/lib/clinic/opd-info";
import { photoStore } from "@/lib/clinic/step-photos";
import type { MyOpdInfo } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/opd/info?date=: what to bring, the way to the room, and the first OPD text. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, query }): Promise<MyOpdInfo> => {
  const date = query.get("date");
  if (date && !isDate(date)) throw new ApiFail("bad_request", "Pick a real date.", { fields: ["date"] });
  return myOpdInfo(clinicDb(), photoStore(), user.profile.id, date, Date.now());
});
