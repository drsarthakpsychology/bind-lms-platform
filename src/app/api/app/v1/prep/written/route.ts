import { appRoute } from "@/lib/app-api/route";
import { writtenHome } from "@/lib/prep/written-home";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/written?kind=long|short: what the picker offers, weak ones due again, and the student's own answers. */
export const GET = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, query }) => ({ v: 1, ...(await writtenHome(user.profile.id, query.get("kind") === "short" ? "short" : "long")) }));
