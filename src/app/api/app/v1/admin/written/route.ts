import { appRoute } from "@/lib/app-api/route";
import { reviewList } from "@/lib/prep/written-server";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/written?show=marked: written answers to mark (default) or marked. */
export const GET = appRoute({ auth: "admin" }, async ({ query }) => ({ items: await reviewList(query.get("show") === "marked" ? "marked" : "sent") }));
