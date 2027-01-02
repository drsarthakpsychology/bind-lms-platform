import { z } from "zod";
import { isSuperAdmin } from "@/lib/auth/guards";
import { addConcernNote, concernNotes } from "@/lib/doubts/notes";
import type { ConcernNotes } from "@/lib/app-api/contract-practise-admin";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { once } from "@/lib/idempotency";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/doubts/:id/notes: what the admins wrote for themselves on a private concern. Every admin reads it, never a student. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<ConcernNotes> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  return concernNotes(params.id, isSuperAdmin(user.profile));
});

const schema = z.object({ text: z.string().trim().min(1).max(2000) }).strict();

/** POST { text }: add a note (super admin only). Answers the list. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ req, user, params, body, limitWrite }): Promise<ConcernNotes> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { text } = await body(schema, 16_000);
  await limitWrite(`app:concern-note:${user.profile.id}`, 30);
  return once({ req, userId: user.profile.id, scope: `concern-note:${params.id}`, input: { text } }, async () => {
    const r = await addConcernNote(user.profile, params.id, text);
    if (r.error) throw new ApiFail(/gone/.test(r.error) ? "not_found" : /switched on/.test(r.error) ? "unavailable" : "server_error", r.error);
    return concernNotes(params.id, true);
  });
});
