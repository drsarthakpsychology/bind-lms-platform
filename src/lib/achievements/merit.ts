import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { newCredentialId } from "./storage";

/**
 * The monthly merit certificate (owner decision 38). The monthly job only
 * prepares it: one certificate type per month and a draft for each winner. The
 * admin issues it (nothing is given by itself, owner 23 Dec 2026), and only
 * then is there a PDF, a check page and a notice. One per student per month.
 */

export type MeritInput = { userId: string; name: string; email: string | null; rollNumber: string | null; monthLabel: string; month: string; detail: string };

/** A type made by the monthly job. It has no signature of its own: the default one signs it when the admin issues it. */
export const isMeritSlug = (slug: unknown): boolean => typeof slug === "string" && slug.startsWith("merit-");

/** The certificate type for a month, created on first use (kept off the automatic badge list). */
export async function meritAchievement(admin: SupabaseClient, month: string, label: string): Promise<{ id: string | null; error: string | null }> {
  const slug = `merit-${month.slice(0, 7)}`;
  const { data, error } = await admin.from("achievements").select("id").eq("slug", slug).maybeSingle();
  if (error) return { id: null, error: error.message };
  if (data) return { id: data.id as string, error: null };
  const ins = await admin
    .from("achievements")
    .insert({ slug, type: "certificate", title: `Monthly merit · ${label}`, description: `Among the top performers of ${label} on VIBHA.`, requirements: {}, enabled: false, tone: "gold" })
    .select("id")
    .single();
  if (ins.error) {
    // Raced with another run: read it back.
    const again = await admin.from("achievements").select("id").eq("slug", slug).maybeSingle();
    return again.data ? { id: again.data.id as string, error: null } : { id: null, error: ins.error.message };
  }
  return { id: ins.data.id as string, error: null };
}

export async function issueMeritCertificate(admin: SupabaseClient, achievementId: string, input: MeritInput): Promise<{ issued: boolean; error: string | null }> {
  const { data: existing, error: readErr } = await admin.from("credentials").select("id").eq("user_id", input.userId).eq("achievement_id", achievementId).limit(1);
  if (readErr) return { issued: false, error: readErr.message };
  if (existing?.length) return { issued: false, error: null };

  const credentialId = newCredentialId();
  const { error } = await admin.from("credentials").insert({
    credential_id: credentialId,
    user_id: input.userId,
    achievement_id: achievementId,
    type: "certificate",
    // Never issued by the job: it waits as a draft until the admin gives it (Certificates, Issued).
    status: "draft",
    student_name: input.name,
    reason: input.detail,
  });
  if (error) return { issued: false, error: error.message };
  return { issued: true, error: null };
}
