import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { photoSchema, startPhoto } from "@/lib/clinic/opd-info";
import { needPhotoStore } from "@/lib/clinic/step-photos";
import type { StepPhotoUpload } from "@/lib/app-api/contract-day";

export const runtime = "nodejs";

/** POST { contentType, bytes, noPatient: true }: a private place for one photo of the way to the room. */
export const POST = appRoute({ auth: "superAdmin" }, async ({ user, body, limitWrite }): Promise<StepPhotoUpload> => {
  const b = await body(photoSchema, 512);
  await limitWrite(`app:clinic-admin:${user.profile.id}`, 60);
  return startPhoto(clinicDb(), needPhotoStore(), b, user.profile.id, Date.now());
});
