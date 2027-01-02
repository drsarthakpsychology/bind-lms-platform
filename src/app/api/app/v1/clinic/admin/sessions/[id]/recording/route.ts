import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { isSuperAdmin } from "@/lib/auth/guards";
import { ApiFail } from "@/lib/app-api/respond";
import { isUuid } from "@/lib/clinic/schemas";
import { recordingSchema, sessionRecording, writeSessionRecording } from "@/lib/clinic/session-recording";
import type { AdminSessionRecording } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

const known = (id: string) => {
  if (!isUuid(id)) throw new ApiFail("not_found", "That session was not found.");
  return id;
};

/** GET: which lecture is the recording of this session, and the ones to choose from. */
export const GET = appRoute<{ id: string }>({ auth: "admin" }, async ({ user, params }): Promise<AdminSessionRecording> => sessionRecording(clinicDb(), known(params.id), isSuperAdmin(user.profile), Date.now()));

/** PUT { lessonId }. Null takes the link away. */
export const PUT = appRoute<{ id: string }>({ auth: "superAdmin", sandbox: true }, async ({ user, params, body, limitWrite }): Promise<AdminSessionRecording> => {
  const b = await body(recordingSchema, 1024);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return writeSessionRecording(clinicDb(), known(params.id), b.lessonId, Date.now());
});
