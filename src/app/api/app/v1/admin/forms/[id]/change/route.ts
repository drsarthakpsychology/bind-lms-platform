import { z } from "zod";
import { duplicateForm, removeForm, setFormOpen } from "@/app/(dashboard)/admin/forms/actions";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import type { AdminFormChanged } from "@/lib/app-api/contract-practise-admin";

export const runtime = "nodejs";

const schema = z.strictObject({ action: z.enum(["open", "close", "copy", "remove"]) });

/**
 * POST /api/app/v1/admin/forms/:id/change: open, close, copy or delete a form
 * (the website's own actions). A form with answers is never deleted: it is
 * closed, and the answer says so. Super Admin only.
 */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminFormChanged> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  const { action } = await body(schema, 512);
  await limitWrite(`app:forms:${user.profile.id}`, 30);
  if (action === "remove") {
    const r = await removeForm(params.id, true);
    if (r.error) throw new ApiFail("bad_request", r.error);
    return { id: params.id, outcome: r.outcome === "deleted" ? "deleted" : "closed" };
  }
  const r = action === "copy" ? await duplicateForm(params.id) : await setFormOpen(params.id, action === "open");
  if (r.error || !r.id) throw new ApiFail("bad_request", r.error ?? "Could not change the form.");
  return { id: r.id, outcome: action === "copy" ? "copied" : action === "open" ? "opened" : "closed" };
});
