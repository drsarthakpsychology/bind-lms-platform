import { appRoute } from "@/lib/app-api/route";
import { openOne } from "@/lib/prep/written-home";
import type { Shape } from "@/lib/prep/written-items";

export const runtime = "nodejs";

/** GET /api/app/v1/prep/written/open?kind=&subject=&topic=&marks=&shape=&not=: one question to open now. */
export const GET = appRoute({ auth: "bearer", gates: { path: "/prep", flag: "learn" } }, async ({ user, query }) => {
  const one = (k: string) => query.get(k)?.slice(0, 120) || undefined;
  const id = await openOne(user.profile.id, one("kind") === "short" ? "short" : "long", { subject: one("subject"), topic: one("topic"), marks: Number(one("marks")) || undefined, shape: one("shape") as Shape | undefined, not: one("not") });
  return { id };
});
