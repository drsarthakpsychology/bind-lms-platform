import { z } from "zod";
import { setArchived } from "@/app/(dashboard)/admin/emails/mail-actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";

export const runtime = "nodejs";

/** POST { archived }: put an email reply away, or back in the inbox (the website's setArchived). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ params, body }) => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { archived } = await body(z.object({ archived: z.boolean() }).strict(), 256);
  const r = await setArchived(params.id, archived);
  if (r.error) throw new ApiFail(r.error === "Not authorized." ? "forbidden" : "server_error", r.error);
  return { archived };
});
