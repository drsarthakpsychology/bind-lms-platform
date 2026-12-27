import type { SiteFactsAdmin } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { adminFacts, factSchema, saveFact } from "@/lib/site-facts/server";

export const runtime = "nodejs";

/** GET: every fact of the public website, who changed it, and the value before. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<SiteFactsAdmin> => adminFacts(isSuperAdmin(user.profile)));

/** PUT { key, rev, shown, value }: visitors read it on their next page (Super Admin). */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<SiteFactsAdmin> => {
  const b = await body(factSchema, 4096);
  await limitWrite(`app:site-facts:${user.profile.id}`, 30);
  return saveFact(user.profile, b);
});
