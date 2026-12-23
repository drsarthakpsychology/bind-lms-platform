import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { askForClearer } from "@/lib/profile-photo/store";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/people/:id/photo-again: ask for a clearer photo at their next visit. */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params }) => {
  const r = await askForClearer(params.id, user.profile);
  if (r.error) throw new ApiFail("bad_request", r.error);
  return { ok: true };
});
