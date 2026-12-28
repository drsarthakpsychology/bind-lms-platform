import { z } from "zod";
import { loadProfileRow } from "@/lib/app-api/guard";
import { buildMe } from "@/lib/app-api/me";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { continueWithNumber } from "@/lib/profile-number/actions";

export const runtime = "nodejs";

const schema = z.object({ number: z.string().trim().min(1).max(40), team: z.boolean() }).strict();

/** POST /api/app/v1/me/number: Continue on the page about the number. `team`: the page said that the OPD team sees it. Answers the account as it is now. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body }) => {
  if (user.profile.role !== "student") throw new ApiFail("forbidden");
  const b = await body(schema);
  const r = await continueWithNumber(b.number, b.team);
  if (r.error) throw new ApiFail("bad_request", r.error, { fields: ["number"] });
  const fresh = await loadProfileRow(user.profile.id);
  return buildMe(fresh?.profile ?? user.profile, fresh?.name ?? user.name);
});
