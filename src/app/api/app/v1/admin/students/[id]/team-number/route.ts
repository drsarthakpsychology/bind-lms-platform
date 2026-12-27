import { z } from "zod";
import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import { uuid } from "@/lib/app-api/schemas";
import { adminTeamNumber, setTeamNumberHidden, type AdminTeamNumber } from "@/lib/profile-number/store";

export const runtime = "nodejs";

const schema = z.object({ hidden: z.boolean() }).strict();

/** POST /api/app/v1/admin/students/:id/team-number: hide this person's number from their team, or show it again (Super Admin only). */
export const POST = appRoute<{ id: string }>({ auth: "superAdmin" }, async ({ user, params, body, limitWrite }): Promise<AdminTeamNumber> => {
  if (!uuid.safeParse(params.id).success) throw new ApiFail("not_found");
  await limitWrite(`app:team-number:${user.profile.id}`, 30);
  const r = await setTeamNumberHidden(user.profile, params.id, (await body(schema)).hidden);
  if (r.error) throw new ApiFail("bad_request", r.error);
  return adminTeamNumber(params.id);
});
