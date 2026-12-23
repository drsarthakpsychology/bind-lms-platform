import { ApiFail } from "@/lib/app-api/respond";
import { appRoute } from "@/lib/app-api/route";
import type { CourseFile } from "@/lib/app-api/contract";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { myDataFile } from "@/lib/course-end/store";

export const runtime = "nodejs";
export const maxDuration = 60;

/** The server's answers stop at 4.5 MB, and base64 adds a third. */
const APP_MAX_BYTES = 3_200_000;

/** GET /api/app/v1/me/requests/:id/file: the caller's own data copy, inside the answer, while their approved request is open. */
export const GET = appRoute<{ id: string }>({ auth: "bearer" }, async ({ user, params, limitStrict }): Promise<CourseFile> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found");
  await limitStrict(`data-copy:${user.profile.id}`, 3);
  const f = await myDataFile(clinicDb(), { id: user.profile.id, email: user.profile.email, name: user.name }, params.id, Date.now());
  const bytes = Buffer.from(f.html, "utf8");
  if (bytes.length > APP_MAX_BYTES) throw new ApiFail("too_large", "Your file is too big for the phone. Open My requests on the website to download it.");
  return { fileName: f.fileName, mimeType: "text/html", base64: bytes.toString("base64") };
});
