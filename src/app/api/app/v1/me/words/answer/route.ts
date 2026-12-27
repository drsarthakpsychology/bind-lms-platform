import type { MyWordsPage } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { answerSchema, answerShortened } from "@/lib/site-facts/student-words";

export const runtime = "nodejs";

/** POST { rev, yes }: the student's answer to the shortened text. Only after a yes is it public. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<MyWordsPage> => {
  const b = await body(answerSchema, 256);
  await limitWrite(`app:my-words:${user.profile.id}`, 10);
  return answerShortened(user.profile, b);
});
