import { z } from "zod";
import { changePerson } from "@/app/(dashboard)/admin/people/actions";
import { emailOfKey, failFrom } from "@/lib/app-api/admin-extras";
import type { PersonCrmBody } from "@/lib/app-api/contract-crm";
import type { PersonSaved } from "@/lib/app-api/contract-practise-admin";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

const word = z.string().max(30);
const schema = z.object({ step: word.optional(), reason: word.optional(), from: word.optional(), next: z.string().max(10).nullable().optional(), note: z.string().max(2000).optional(), call: word.optional() });

/** POST /api/app/v1/admin/people/:key/crm: the step, the next day, the source, a note, how a call went (the website's changePerson; super admin only). */
export const POST = appRoute<{ key: string }>({ auth: "superAdmin", once: true }, async ({ user, params, body, limitWrite }): Promise<PersonSaved> => {
  const email = emailOfKey(params.key);
  const b = await body(schema, 16 * 1024);
  await limitWrite(`app:people:${user.profile.id}`, 120);
  const r = await changePerson(email, b as PersonCrmBody);
  if (r.missingStep) throw new ApiFail("unavailable", r.error ?? undefined, { missingStep: true });
  if (r.error) failFrom(r.error);
  return { saved: true };
});
