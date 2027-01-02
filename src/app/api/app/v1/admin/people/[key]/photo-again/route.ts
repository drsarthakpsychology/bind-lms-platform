import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { askForClearer } from "@/lib/profile-photo/store";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/people/:key/photo-again: ask for a clearer photo at their next visit (:key is the student's id). The folder is [key] because Next allows one name per place. */
export const POST = appRoute<{ key: string }>({ auth: "superAdmin", once: true }, async ({ user, params }) => {
  const r = await askForClearer(params.key, user.profile);
  if (r.error) throw new ApiFail("bad_request", r.error);
  return { ok: true };
});
