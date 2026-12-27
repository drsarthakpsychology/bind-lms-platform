import type { SiteFactsAdmin } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { factUndoSchema, undoFact } from "@/lib/site-facts/server";

export const runtime = "nodejs";

/** POST { key, rev }: back to the value before (Super Admin). */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<SiteFactsAdmin> => {
  const b = await body(factUndoSchema, 512);
  await limitWrite(`app:site-facts:${user.profile.id}`, 30);
  return undoFact(user.profile, b);
});
