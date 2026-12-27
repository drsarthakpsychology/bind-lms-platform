import type { StudentWordsAdmin } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { adminWords, askSchema, setAsking } from "@/lib/site-facts/student-words";

export const runtime = "nodejs";

/** GET: what students wrote, and whether they are asked. */
export const GET = appRoute({ auth: "admin" }, async ({ user }): Promise<StudentWordsAdmin> => adminWords(isSuperAdmin(user.profile)));

/** PUT { asking, rev }: ask students, or stop asking (Super Admin). */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<StudentWordsAdmin> => {
  const b = await body(askSchema, 256);
  await limitWrite(`app:student-words:${user.profile.id}`, 30);
  return setAsking(user.profile, b);
});
