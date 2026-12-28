import { appRoute } from "@/lib/app-api/route";
import { setShare } from "@/lib/clinic/team-updates";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/team/share: only older apps. The number is no choice any more, and the answer says so. */
export const PUT = appRoute({ auth: "bearer" }, async () => setShare());
