import type { MyWordsPage } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { markAsked } from "@/lib/site-facts/student-words";

export const runtime = "nodejs";

/** POST: the student saw the question. It does not come again. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, limitWrite }): Promise<MyWordsPage> => {
  await limitWrite(`app:my-words:${user.profile.id}`, 10);
  return markAsked(user.profile);
});
