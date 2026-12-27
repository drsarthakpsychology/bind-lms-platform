import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { openQuestion } from "@/lib/clinic/session-question";
import type { OpenSessionQuestion } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** GET /api/app/v1/clinic/question: the one question after a session for my Today. */
export const GET = appRoute({ auth: "bearer" }, async ({ user }): Promise<OpenSessionQuestion> => openQuestion(clinicDb(), user.profile.id, Date.now()));
