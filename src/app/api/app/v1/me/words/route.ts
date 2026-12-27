import type { MyWordsPage } from "@/lib/app-api/contract-site";
import { appRoute } from "@/lib/app-api/route";
import { myWords, myWordsSchema, saveMyWords, takeBackWords } from "@/lib/site-facts/student-words";

export const runtime = "nodejs";

/** GET: should this student be asked now, and what they wrote. */
export const GET = appRoute({ auth: "bearer" }, async ({ user, limitFast }): Promise<MyWordsPage> => {
  limitFast(`app:my-words:${user.profile.id}`, 60);
  return myWords(user.profile);
});

/** PUT { answers, name, website, adult }: write or change them. A change waits for a new yes. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<MyWordsPage> => {
  const b = await body(myWordsSchema, 16_384);
  await limitWrite(`app:my-words:${user.profile.id}`, 10);
  return saveMyWords(user.profile, b);
});

/** DELETE: take them back. They leave the website and the database at once. */
export const DELETE = appRoute({ auth: "bearer" }, async ({ user, limitWrite }): Promise<MyWordsPage> => {
  await limitWrite(`app:my-words:${user.profile.id}`, 10);
  return takeBackWords(user.profile);
});
