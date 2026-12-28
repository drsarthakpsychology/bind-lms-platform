import { z } from "zod";
import { openDeletion, requestDeletion } from "@/lib/app-api/deletion";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { DeletionRequestResult, DeletionRequestState } from "@/lib/app-api/contract";

export const runtime = "nodejs";

const schema = z.object({ reason: z.string().max(1000).optional() });

/** GET /api/app/v1/me/deletion-request: is my request open, and since when? */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<DeletionRequestState> => openDeletion(user.profile.id));

/** POST /api/app/v1/me/deletion-request: ask the school to delete this account. A person checks it. Asked again while it is open: the first one is the answer. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body, limitStrict }): Promise<DeletionRequestResult> => {
  const { reason } = await body(schema, 4096);
  await limitStrict(`app:deletion:${user.profile.id}`, 3);
  const r = await requestDeletion(user.profile, user.name, reason ?? null);
  if (!r.ok) throw new ApiFail("server_error", "Couldn't send that. Try again, or write to us.");
  return { received: true, at: r.at };
});
