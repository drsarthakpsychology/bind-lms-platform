import { z } from "zod";
import { addEmail } from "@/app/(dashboard)/admin/people/actions";
import { emailOfKey, failFrom } from "@/lib/app-api/admin-extras";
import type { AddEmailBody, AddEmailSaved } from "@/lib/app-api/contract-practise-admin";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

const schema: z.ZodType<AddEmailBody> = z.object({ email: z.string().max(200) });

/** POST /api/app/v1/admin/people/:key/add-email { email }: the email of somebody who gave only a phone number (the website's addEmail; super admin only). */
export const POST = appRoute<{ key: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }): Promise<AddEmailSaved> => {
  const email = emailOfKey(params.key);
  const b = await body(schema, 1024);
  await limitWrite(`app:people:${user.profile.id}`, 120);
  const r = await addEmail(email, b.email);
  if (r.taken) throw new ApiFail("conflict", r.error ?? undefined, { openKey: r.openKey ?? null });
  if (r.error || !r.key) failFrom(r.error ?? "Could not save the email.");
  return { saved: true, key: r.key };
});
