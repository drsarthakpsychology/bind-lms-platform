import { NextResponse } from "next/server";
import { z } from "zod";
import { requireSuperAdmin } from "@/lib/auth/guards";
import { auditQuietly } from "@/lib/auth/audit";
import { plainState, type FlagStatus } from "@/lib/flags";
import { CHANGED } from "@/lib/ops/seen";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({
  key: z.string().min(1).max(64),
  status: z.enum(["off", "live", "unlocked"]),
  /** What the page showed. Left out: it saves as always. */
  from: z.enum(["off", "live", "unlocked"]).optional(),
});

/**
 * POST /api/admin/flags: set a feature flag's three-state status
 * (off | live | unlocked). `enabled` is kept in sync (status !== "off") so
 * anything still reading the boolean keeps working. Admin-only.
 */
export async function POST(req: Request) {
  const actor = await requireSuperAdmin();
  if (!actor) {
    return NextResponse.json({ error: "Not authorized." }, { status: 401 });
  }
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const admin = createAdminClient();
  if (parsed.data.from) {
    const { key, status, from } = parsed.data;
    const { data } = await admin.from("feature_flags").select("status").eq("key", key).maybeSingle();
    const now = (data as { status: FlagStatus | null } | null)?.status;
    const plain = (x: FlagStatus) => plainState(key, x);
    if (now && plain(now) !== plain(from) && plain(now) !== plain(status)) return NextResponse.json({ error: CHANGED, changed: true, now: plain(now) }, { status: 409 });
  }
  const { error } = await admin
    .from("feature_flags")
    .update({
      status: parsed.data.status,
      enabled: parsed.data.status !== "off",
      updated_at: new Date().toISOString(),
    })
    .eq("key", parsed.data.key);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await auditQuietly(admin, { action: "feature_flag.set", targetType: "feature_flag", targetId: parsed.data.key, details: { status: parsed.data.status }, actor: { id: actor.id, email: actor.email ?? null } });
  return NextResponse.json({ ok: true });
}
