import { NextResponse } from "next/server";
import { z } from "zod";
import { requireStudentApi } from "@/lib/auth/api-guard";
import { isSupportVisit, JOURNAL_PRIVATE } from "@/lib/auth/support-visit";
import { createAdminClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

const revokeSchema = z.object({
  shareId: z.string().uuid(),
});

/**
 * DELETE /api/practice/journal/share: end an old share. A journal
 * entry can no longer be shared; this only closes ones made before. Only the sharer
 * (or the share recipient) can revoke; owner-only RLS enforces it.
 */
export async function DELETE(req: Request) {
  const access = await requireStudentApi({ path: "/reflect", flag: "journal" });
  if (!access.ok) return access.response;
  if (await isSupportVisit()) return NextResponse.json({ error: JOURNAL_PRIVATE }, { status: 403 });
  const profile = access.profile;
  const user = profile;

  const body = await req.json().catch(() => null);
  const parsed = revokeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "invalid body" }, { status: 400 });

  const admin = createAdminClient();
  // Revoke = set revoked_at (keep the log row: "revocable, logged").
  const { error } = await admin
    .from("journal_shares")
    .update({ revoked_at: new Date().toISOString() })
    .eq("id", parsed.data.shareId)
    .eq("shared_by", user.id);
  if (error) return NextResponse.json({ error: "revoke failed" }, { status: 500 });

  return NextResponse.json({ ok: true });
}
