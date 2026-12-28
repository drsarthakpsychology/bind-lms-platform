import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { dailyEmailLimit } from "./email-plan";
import { SIGNATORIES_KEY, startingSignatories, type DefaultSignatory } from "./defaults";
import { emailConfigured, emailsSentToday, signatureOptions } from "./server";

/**
 * Certificates, Settings: who signs by default, the saved signature images,
 * and email (today's allowance and the waiting queue). The settings page,
 * the studio's starting signatories and the app's
 * GET /admin/certificates/settings all read this.
 */
export type CertificateSettings = {
  signatories: DefaultSignatory[];
  signatures: { id: string; label: string; url: string | null }[];
  email: { configured: boolean; limit: number; sentToday: number; waiting: number };
};

export async function loadDefaultSignatories(admin: SupabaseClient): Promise<DefaultSignatory[]> {
  const saved = await admin.from("admin_settings").select("value").eq("key", SIGNATORIES_KEY).maybeSingle();
  return startingSignatories(saved.error ? null : saved.data?.value);
}

/**
 * The first default signatory with a saved signature image, for a certificate
 * type that has none of its own (the monthly merit). Null when there is none,
 * or it could not be read: then nothing is signed.
 */
export async function defaultSignature(admin: SupabaseClient): Promise<{ path: string; name: string; role: string } | null> {
  const signing = (await loadDefaultSignatories(admin)).filter((s) => s.signatureFrom);
  if (!signing.length) return null;
  const { data, error } = await admin.from("achievements").select("id, signature_asset_path").in("id", signing.map((s) => s.signatureFrom!));
  if (error) return null;
  const paths = new Map((data ?? []).map((a) => [a.id as string, a.signature_asset_path as string | null]));
  for (const s of signing) {
    const path = paths.get(s.signatureFrom!);
    if (path) return { path, name: s.name, role: s.role };
  }
  return null;
}

export async function loadCertificateSettings(admin: SupabaseClient): Promise<CertificateSettings> {
  const configured = emailConfigured();
  const [signatories, signatures, sentToday, queue] = await Promise.all([
    loadDefaultSignatories(admin),
    signatureOptions(admin).catch(() => []),
    configured ? emailsSentToday(admin).catch(() => 0) : Promise.resolve(0),
    admin.from("certificate_email_queue").select("id", { count: "exact", head: true }).eq("status", "queued"),
  ]);
  return { signatories, signatures, email: { configured, limit: dailyEmailLimit(), sentToday, waiting: queue.error ? 0 : (queue.count ?? 0) } };
}
