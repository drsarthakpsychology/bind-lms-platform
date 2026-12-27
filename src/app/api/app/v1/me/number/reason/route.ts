import { z } from "zod";
import { loadProfileRow } from "@/lib/app-api/guard";
import { buildMe } from "@/lib/app-api/me";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { hideWithReason } from "@/lib/profile-number/actions";

export const runtime = "nodejs";

const schema = z.object({ number: z.string().max(40), reason: z.string().trim().min(1).max(2000), clientId: z.string().regex(/^[A-Za-z0-9_.:-]{8,100}$/) }).strict();

/** POST /api/app/v1/me/number/reason: why the team should not have the number. Hidden at once; answers the account as it is now. */
export const POST = appRoute({ auth: "bearer" }, async ({ user, body }) => {
  if (user.profile.role !== "student") throw new ApiFail("forbidden");
  const b = await body(schema);
  const r = await hideWithReason(b.number, b.reason, b.clientId);
  if (r.error) throw new ApiFail("bad_request", r.error, { fields: ["reason"] });
  const fresh = await loadProfileRow(user.profile.id);
  return buildMe(fresh?.profile ?? user.profile, fresh?.name ?? user.name);
});
