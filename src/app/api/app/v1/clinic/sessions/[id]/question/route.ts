import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { answerSchema, answerSessionQuestion, mySessionQuestion } from "@/lib/clinic/session-question";
import type { MySessionQuestion } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

const known = (id: string) => {
  if (!isUuid(id)) throw new ApiFail("not_found", "That session was not found.");
  return id;
};

/** GET: the question after this session, when I was in. */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params }): Promise<MySessionQuestion> => mySessionQuestion(clinicDb(), user.profile.id, known(params.id), Date.now()));

/** POST { clientId, answer } or { clientId, skip: true }. Sending it again is safe. */
export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, body, limitWrite }): Promise<MySessionQuestion> => {
  const b = await body(answerSchema, 4096);
  await limitWrite(`app:clinic:${user.profile.id}`, 30);
  return answerSessionQuestion(clinicDb(), user.profile.id, known(params.id), b, Date.now());
});
