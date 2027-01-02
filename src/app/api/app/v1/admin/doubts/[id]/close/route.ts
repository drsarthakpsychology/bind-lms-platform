import { z } from "zod";
import { closeConcern } from "@/lib/doubts/notes";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

const schema = z.object({ reason: z.string().trim().max(300).optional() }).strict();

/** POST /api/app/v1/admin/doubts/:id/close { reason? }: close a private concern without a reply. The student is told kindly; writing again opens it. Super admin only. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<{ closed: true }> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { reason } = await body(schema, 2048);
  await limitWrite(`app:concern-close:${user.profile.id}`, 30);
  const r = await closeConcern(user.profile, params.id, reason || null);
  if (r.error) throw new ApiFail(/gone/.test(r.error) ? "not_found" : /not closed/.test(r.error) ? "server_error" : "conflict", r.error);
  return { closed: true };
});
