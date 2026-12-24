import { z } from "zod";
import { clinicDb } from "@/lib/clinic/db";
import { appRoute } from "@/lib/app-api/route";
import { ApiFail } from "@/lib/app-api/respond";
import { once } from "@/lib/idempotency";
import { isUuid } from "@/lib/clinic/schemas";
import { finishUpload } from "@/lib/clinic/papers/docs";
import { paperStore } from "@/lib/clinic/papers/storage";
import { refusedInApp } from "@/lib/app-api/patient";
import type { ClinicOpdPaperDone } from "@/lib/app-api/contract";

export const runtime = "nodejs";

/** POST /api/app/v1/clinic/opd/papers/:id/done: the server checks the file (a PDF, not too big) and hands it in. Sending it again is safe. */
// Older app versions send no tick. One that is sent has to be a yes.
const schema = z.object({ detailsRemoved: z.boolean().optional(), falseAlarm: z.boolean().optional() });

export const POST = appRoute<{ id: string }>({ auth: "bearer" }, async ({ req, user, params, body, limitWrite }): Promise<ClinicOpdPaperDone> => {
  if (!isUuid(params.id)) throw new ApiFail("not_found", "That paper was not found.");
  const sent: z.infer<typeof schema> = req.headers.get("content-length") === "0" ? {} : await body(schema, 1024).catch(() => ({ detailsRemoved: undefined, falseAlarm: undefined }));
  if (sent.detailsRemoved === false) throw new ApiFail("bad_request", "Remove the patient's details from the PDF, then tick the box.");
  await limitWrite(`app:clinic-papers:${user.profile.id}`, 30);
  // The paper id is the key: a repeat (or a lost answer) gets the first result.
  return once({ req, key: `paper-done-${params.id}`, userId: user.profile.id, scope: `clinic-paper-done:${params.id}`, input: params.id }, () =>
    finishUpload(clinicDb(), paperStore(), user.profile.id, params.id, Date.now(), sent.falseAlarm === true).catch(refusedInApp),
  );
});
