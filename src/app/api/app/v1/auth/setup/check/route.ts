import { appRoute } from "@/lib/app-api/route";
import { setupCheckSchema } from "@/lib/app-api/schemas";
import { ApiFail } from "@/lib/app-api/respond";
import { checkSetupToken, LINK_NOT_CHECKED } from "@/lib/auth/setup";

export const runtime = "nodejs";

/** POST /api/app/v1/auth/setup/check: is this setup link still good? Never uses it up. */
export const POST = appRoute({ auth: "public" }, async ({ body, ip, limitStrict }) => {
  await limitStrict(`setup:ip:${ip}`, 20);
  const { token } = await body(setupCheckSchema);
  const link = await checkSetupToken(token);
  // Not checked is not a bad link: the app shows "Try again" for a failed check.
  if (link.reason === "unavailable") throw new ApiFail("server_error", LINK_NOT_CHECKED);
  return link;
});
