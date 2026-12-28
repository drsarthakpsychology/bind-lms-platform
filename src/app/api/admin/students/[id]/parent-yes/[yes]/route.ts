import { ApiFail } from "@/lib/app-api/respond";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { isUuid } from "@/lib/clinic/schemas";
import { webFile } from "@/lib/course-end/web-file";
import { openFile } from "@/lib/parent-yes/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/admin/students/<id>/parent-yes/<yes>: the scan of a parent's signed yes, through a link that works for five minutes. Full admins only. */
export const GET = (_req: Request, ctx: { params: Promise<{ id: string; yes: string }> }) =>
  webFile(async () => {
    const me = await requireSuperAdmin();
    if (!me) throw new ApiFail("forbidden");
    const { id, yes } = await ctx.params;
    const url = isUuid(id) && isUuid(yes) ? await openFile({ id: me.id, email: me.email ?? null }, id, yes) : null;
    if (!url) throw new ApiFail("not_found");
    return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } });
  });
