import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { auditQuietly } from "@/lib/auth/audit";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({
  reportId: z.string().uuid(),
  status: z.enum(["open", "resolved"]),
});

/** POST /api/admin/wall-reports: resolve/dismiss a wall report. Admin-only. */
export async function POST(req: Request) {
  const admin = await requireSuperAdmin();
  if (!admin) return NextResponse.json({ error: "Not authorized." }, { status: 401 });

  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("wall_reports")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.reportId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await auditQuietly(supabase, { action: "wall_report.set_status", targetType: "wall_report", targetId: parsed.data.reportId, details: { status: parsed.data.status }, actor: { id: admin.id, email: admin.email ?? null } });
  return NextResponse.json({ ok: true });
}
