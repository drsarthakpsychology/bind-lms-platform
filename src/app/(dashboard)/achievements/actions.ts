"use server";

import { requireSession } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { evaluate } from "@/lib/achievements/engine";
import { loadEvalCtx } from "@/lib/achievements/server";
import { credentialDownloadUrl } from "@/lib/achievements/storage";
import type { AchievementRequirement } from "@/lib/achievements/rules";
import { ownsCredential, selectOwnedCredentials } from "@/lib/achievements/owned";

export type MyCredential = {
  credential_id: string;
  /** The achievement id the credential was issued for (badges); null for custom certificates. */
  achievement_id?: string | null;
  type: "badge" | "certificate";
  status: "draft" | "approved" | "issued" | "revoked";
  title: string;
  description: string | null;
  icon: string | null;
  tone: string;
  issued_at: string | null;
  revoked_at: string | null;
  revoke_reason: string | null;
  /** Certificates: provisional and expiry (from the studio's database step; absent before it). */
  kind?: string | null;
  expires_at?: string | null;
};

export type MyProgress = {
  id: string;
  type: "badge" | "certificate";
  title: string;
  description: string | null;
  icon: string | null;
  tone: string;
  earned: boolean;
  status: string;
  progress: string;
};

/**
 * The student's own credentials + progress toward every enabled badge. Reads
 * via the service role (never trusts client state); only this student's rows
 * are returned.
 */
export async function loadMyAchievements(): Promise<{ earned: MyCredential[]; progress: MyProgress[] }> {
  const me = await requireSession();
  if (!me) return { earned: [], progress: [] };
  const admin = createAdminClient();

  const COLS = "credential_id, type, status, issued_at, revoked_at, revoke_reason, reason, achievements(id, title, description, icon, tone, requirements)";
  // Their own, plus custom certificates sent to their email address. The studio
  // columns (title, kind, expiry) are read when the database has them.
  const ownCreds = async () => {
    const full = await selectOwnedCredentials(admin, `${COLS}, kind, title, expires_at`, me.id, me.email);
    return full.error ? selectOwnedCredentials(admin, COLS, me.id, me.email) : full;
  };
  const [{ data: creds }, { data: achievements }, ctx] = await Promise.all([
    ownCreds(),
    admin.from("achievements").select("id, type, title, description, icon, tone, requirements, enabled").eq("enabled", true),
    loadEvalCtx(admin, me.id),
  ]);

  const earned: MyCredential[] = (creds ?? []).map((c) => {
    const a = (Array.isArray(c.achievements) ? c.achievements[0] : c.achievements) as Record<string, unknown> | null;
    return {
      credential_id: c.credential_id as string,
      achievement_id: (a?.id as string) ?? null,
      type: c.type as MyCredential["type"],
      status: c.status as MyCredential["status"],
      title: (c.title as string | null) || ((a?.title as string) ?? ""),
      kind: (c.kind as string | null) ?? ((a?.requirements as { studio?: { kind?: string } } | null)?.studio?.kind ?? null),
      expires_at: (c.expires_at as string | null) ?? null,
      description: (a?.description as string) ?? (c.type === "certificate" ? ((c.reason as string) ?? null) : null),
      icon: (a?.icon as string) ?? null,
      tone: (a?.tone as string) ?? "lime",
      issued_at: (c.issued_at as string) ?? null,
      revoked_at: (c.revoked_at as string) ?? null,
      revoke_reason: (c.revoke_reason as string) ?? null,
    };
  });

  const earnedIds = new Set(earned.filter((e) => e.type === "badge" && e.achievement_id).map((e) => e.achievement_id as string));
  const progress: MyProgress[] = (achievements ?? [])
    .filter((a) => a.type === "badge")
    .map((a) => {
      const r = evaluate((a.requirements ?? {}) as AchievementRequirement, ctx);
      return {
        id: a.id as string,
        type: "badge",
        title: a.title as string,
        description: (a.description as string) ?? null,
        icon: (a.icon as string) ?? null,
        tone: (a.tone as string) ?? "lime",
        earned: earnedIds.has(a.id as string),
        status: earnedIds.has(a.id as string) ? "earned" : "locked",
        progress: r.reason,
      };
    });

  return { earned, progress };
}

/** Signed download URL for the student's OWN issued certificate PDF. */
export async function downloadMyCertificate(credentialId: string): Promise<{ url: string | null; error: string | null }> {
  const me = await requireSession();
  if (!me) return { url: null, error: "Not signed in." };
  const admin = createAdminClient();
  // Try with recipient_email (email-linked certificates); older databases lack the column.
  let { data, error } = await admin
    .from("credentials")
    .select("pdf_storage_path, status, user_id, recipient_email")
    .eq("credential_id", credentialId)
    .maybeSingle();
  if (error) ({ data, error } = await admin.from("credentials").select("pdf_storage_path, status, user_id").eq("credential_id", credentialId).maybeSingle());
  if (!data || !ownsCredential(data as { user_id?: unknown; recipient_email?: unknown }, me.id, me.email)) return { url: null, error: "Not found." };
  if (data.status !== "issued") return { url: null, error: "Certificate not yet issued." };
  // Studio certificates may have been issued without a stored PDF (the PDF is
  // redrawn from the record on demand). Point at the redraw route instead of
  // failing with a misleading "not issued" error.
  if (!data.pdf_storage_path) return { url: `/api/certificates/${credentialId}/pdf`, error: null };
  const url = await credentialDownloadUrl(data.pdf_storage_path as string, 60 * 15);
  return { url, error: null };
}
