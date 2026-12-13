import { signOutOthers } from "@/lib/app-api/admin-devices";
import { appRoute } from "@/lib/app-api/route";

export const runtime = "nodejs";

/** POST /api/app/v1/admin/devices/mine/sign-out-others: every browser and every other phone of this admin is signed out; this phone stays. */
export const POST = appRoute({ auth: "admin" }, async ({ user, limitWrite }) => {
  await limitWrite(`app:devices:${user.profile.id}`, 30);
  return signOutOthers(user);
});
