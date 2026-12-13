import { signOutOne, signOutOneSchema } from "@/lib/app-api/admin-devices";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/**
 * POST /api/app/v1/admin/devices/mine/sign-out: sign out one of the admin's
 * own browsers or other phones. Any admin, for their own account only (the
 * website's signOutOneDevice uses requireAdmin too).
 */
export const POST = appRoute({ auth: "admin" }, async ({ user, body, limitWrite }) => {
  const b = await body(signOutOneSchema, 512);
  await limitWrite(`app:devices:${user.profile.id}`, 30);
  return signOutOne(user, b.kind, b.id);
});
