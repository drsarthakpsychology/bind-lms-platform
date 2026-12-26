import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { adminSessionQuestion, questionSchema, writeSessionQuestion } from "@/lib/clinic/session-question";
import type { AdminSessionQuestion } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

const known = (id: string) => {
  if (!isUuid(id)) throw new ApiFail("not_found", "That session was not found.");
  return id;
};

/** GET: the question of this session and the answers. Only admins read them. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminSessionQuestion> => adminSessionQuestion(clinicDb(), known(params.id), isSuperAdmin(user.profile), Date.now()));

/** PUT { question }. Null: no question for this session. */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<AdminSessionQuestion> => {
  const b = await body(questionSchema, 2048);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return writeSessionQuestion(clinicDb(), known(params.id), b.question, user.profile.id, Date.now());
});
