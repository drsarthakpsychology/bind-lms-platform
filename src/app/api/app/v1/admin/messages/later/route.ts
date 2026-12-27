import type { TalkLaterList } from "@/lib/app-api/contract-today";
import { appRoute } from "@/lib/app-api/route";
import { clinicDb } from "@/lib/clinic/db";
import { putOffTalk, readTalkLater, talkLaterSchema } from "@/lib/today/later";

export const runtime = "nodejs";

/** GET /api/app/v1/admin/messages/later: the doubts, emails and team messages this admin put off, on whatever phone. */
export const GET = appRoute({ auth: "admin", sandbox: true }, async ({ user }): Promise<TalkLaterList> => readTalkLater(clinicDb(), user.profile.id, Date.now()));

/** POST { key, until | null, at }: put off until then, or back now. Only his own list; nobody else sees a change. */
export const POST = appRoute({ auth: "admin", sandbox: true }, async ({ user, body, limitWrite }): Promise<{ saved: true }> => {
  const b = await body(talkLaterSchema, 512);
  await limitWrite(`app:talk-later:${user.profile.id}`, 240);
  return putOffTalk(clinicDb(), user.profile.id, b, Date.now());
});
