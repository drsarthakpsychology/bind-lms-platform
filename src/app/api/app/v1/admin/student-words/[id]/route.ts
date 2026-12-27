import type { StudentWordsAdmin } from "@/lib/app-api/contract-site";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { isUuid } from "@/lib/clinic/schemas";
import { decideWords, decideWordsSchema } from "@/lib/site-facts/student-words";

export const runtime = "nodejs";

/** POST { rev, use }: show these words on the website, or with `use: null` do not (Super Admin). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<StudentWordsAdmin> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  const b = await body(decideWordsSchema, 16_384);
  await limitWrite(`app:student-words:${user.profile.id}`, 30);
  return decideWords(user.profile, params.id, b);
});
