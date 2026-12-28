import { ApiFail } from "@/lib/app-api/respond";
import { requireSession } from "@/lib/auth/guards";
import { isSupportVisit, JOURNAL_PRIVATE } from "@/lib/auth/support-visit";
import { clinicDb } from "@/lib/clinic/db";
import { isUuid } from "@/lib/clinic/schemas";
import { myDataFile } from "@/lib/course-end/store";
import { fileResponse, webFile } from "@/lib/course-end/web-file";
import { rateLimitWrite } from "@/lib/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** GET /api/me/requests/<id>/file: the signed-in student's own data copy, while their approved request is open. No admin can use it. */
export const GET = (_req: Request, ctx: { params: Promise<{ id: string }> }) =>
  webFile(async () => {
    const me = await requireSession();
    if (!me) throw new ApiFail("unauthenticated");
    const { id } = await ctx.params;
    if (!isUuid(id)) throw new ApiFail("not_found");
    if (!(await rateLimitWrite(`data-copy:${me.id}`, 3))) throw new ApiFail("rate_limited");
    const db = clinicDb();
    const { data } = await db.from("profiles").select("name").eq("id", me.id).maybeSingle();
    const f = await myDataFile(db, { id: me.id, email: me.email, name: (data?.name as string | null) ?? null }, id, Date.now(), (await isSupportVisit()) ? { journal_entries: JOURNAL_PRIVATE } : {});
    return fileResponse(f.fileName, "text/html", Buffer.from(f.html, "utf8"));
  });
