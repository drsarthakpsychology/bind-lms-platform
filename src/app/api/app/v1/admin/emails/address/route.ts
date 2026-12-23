import { z } from "zod";
import { correctAddressAction } from "@/app/(dashboard)/admin/emails/waiting-actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

const schema = z.object({ userId: uuid, email: z.string().trim().min(3).max(254) });

/** POST /api/app/v1/admin/emails/address: correct the address (and login) of a student whose emails bounce (super admin only). */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<{ saved: true }> => {
  const { userId, email } = await body(schema, 4 * 1024);
  await limitWrite(`app:mail-address:${user.profile.id}`, 20);
  const r = await correctAddressAction(userId, email);
  if (r.error) throw new ApiFail(r.error.startsWith("Only the Super") ? "forbidden" : "bad_request", r.error);
  return { saved: true };
});
