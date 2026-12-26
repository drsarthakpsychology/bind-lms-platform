import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { saveSetting, SETTING } from "@/lib/ops/app-settings";

export const runtime = "nodejs";

const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/);

/** PUT { from: "11:00", to: "17:00" }: the hours in the line students read after writing. */
export const PUT = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }) => {
  const b = await body(z.object({ from: time, to: time }).strict(), 256);
  if (b.to <= b.from) throw new ApiFail("bad_request", "The end is before the start.", { fields: ["to"] });
  await limitWrite(`app:reply-hours:${user.profile.id}`, 20);
  if (await saveSetting(SETTING.hours, b, user.profile.id)) throw new ApiFail("server_error", "Not saved. Try again.");
  return b;
});
