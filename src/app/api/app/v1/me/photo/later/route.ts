import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { photoLater } from "@/lib/profile-photo/store";

export const runtime = "nodejs";

/** POST /api/app/v1/me/photo/later: the photo did not upload, so carry on for the rest of today. */
export const POST = appRoute({ auth: "bearer" }, async ({ user }) => {
  if (!(await photoLater(user.profile.id))) throw new ApiFail("server_error");
  return { ok: true };
});
