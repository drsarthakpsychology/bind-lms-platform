import { z } from "zod";
import { appRoute, GATES } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { acceptConduct } from "@/lib/wall/conduct";
import { addWallPost } from "@/lib/wall/data";
import type { WallWriteResult } from "@/lib/app-api/contract";
import { clientKey, once } from "@/lib/idempotency";

export const runtime = "nodejs";

const schema = z.object({ content: z.string().trim().min(1).max(2000), isAnonymous: z.boolean().default(false), acceptConduct: z.boolean().optional(), clientId: clientKey });

/** POST /api/app/v1/wall/posts: a new post (the website's /api/practice/wall, same limit). */
export const POST = appRoute({ auth: "bearer", gates: GATES.wall }, async ({ req, user, body, limitStrict }): Promise<WallWriteResult> => {
  const input = await body(schema, 12_000);
  await limitStrict(`wall:${user.profile.id}`, 15);
  // I agree on the posting rules: stored when it can be, never a reason to refuse the post.
  if (input.acceptConduct) await acceptConduct(user.profile.id);
  return once({ req, key: input.clientId, userId: user.profile.id, scope: "wall-post", input }, async () => {
    const r = await addWallPost(user.profile.id, { content: input.content, isAnonymous: input.isAnonymous });
    if (!r.ok) throw new ApiFail("server_error", "Couldn't post it. Try again.");
    return r.value;
  });
});
