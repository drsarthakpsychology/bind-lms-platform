import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { chatLinkSchema } from "@/lib/clinic/round-schemas";
import { setChatLink } from "@/lib/clinic/rounds";
import type { ClinicMyRound } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** PUT /api/app/v1/clinic/opd/team/chat-link { link }: the team lead sets (or clears, with null) the team's group chat link. https:// only. */
export const PUT = appRoute({ auth: "bearer" }, async ({ user, body, limitWrite }): Promise<ClinicMyRound> => {
  const b = await body(chatLinkSchema, 1024);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return setChatLink(clinicDb(), user.profile.id, b, Date.now());
});
