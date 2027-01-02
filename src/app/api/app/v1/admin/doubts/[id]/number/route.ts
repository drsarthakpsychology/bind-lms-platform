import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { decideNumberAsk } from "@/lib/profile-number/store";

export const runtime = "nodejs";

const schema = z.object({ keep: z.boolean() }).strict();

/** POST /api/app/v1/admin/doubts/:id/number: Keep hidden, or show the number to the team again (the student sees the page first). Super Admin only. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  await limitWrite(`app:team-number:${user.profile.id}`, 30);
  const r = await decideNumberAsk(user.profile, params.id, (await body(schema)).keep);
  if (r.error) throw new ApiFail("conflict", r.error);
  return { ok: true };
});
