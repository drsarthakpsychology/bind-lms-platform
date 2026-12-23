import { ApiFail } from "@/lib/app-api/respond";
import { requireAdmin } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { recordFile } from "@/lib/course-end/store";
import { fileResponse, webFile } from "@/lib/course-end/web-file";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/students/<id>/record: one student's record to print and sign. Admins only. */
export const GET = (_req: Request, ctx: { params: Promise<{ id: string }> }) =>
  webFile(async () => {
    if (!(await requireAdmin())) throw new ApiFail("forbidden");
    const { id } = await ctx.params;
    if (!isUuid(id)) throw new ApiFail("not_found");
    const f = await recordFile(clinicDb(), id, Date.now());
    return fileResponse(f.fileName, f.mimeType, Buffer.from(f.base64, "base64"));
  });
