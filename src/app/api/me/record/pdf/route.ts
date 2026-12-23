import { ApiFail } from "@/lib/app-api/respond";
import { requireSession } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { recordFile } from "@/lib/course-end/store";
import { fileResponse, webFile } from "@/lib/course-end/web-file";
import { rateLimitFast } from "@/lib/rate-limit-fast";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/me/record/pdf: the signed-in student's own record. */
export const GET = () =>
  webFile(async () => {
    const me = await requireSession();
    if (!me) throw new ApiFail("unauthenticated");
    if (!rateLimitFast(`web:record-pdf:${me.id}`, 10)) throw new ApiFail("rate_limited");
    const f = await recordFile(clinicDb(), me.id, Date.now());
    return fileResponse(f.fileName, f.mimeType, Buffer.from(f.base64, "base64"));
  });
