"use server";

import { requireSession } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/server";
import { evaluate } from "@/lib/achievements/engine";
import { loadEvalCtx } from "@/lib/achievements/server";
import { credentialDownloadUrl } from "@/lib/achievements/storage";
import { achievementsEnabledFor } from "@/lib/achievements/access";
import type { AchievementRequirement } from "@/lib/achievements/rules";

export type MyCredential = {
  credential_id: string;
  student_name: string;
  type: "badge" | "certificate";
  status: "draft" | "approved" | "issued" | "revoked";
  title: string;
  description: string | null;
  icon: string | null;
  tone: string;
  issued_at: string | null;
  revoked_at: string | null;
  revoke_reason: string | null;
  cohort: string | null;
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
export async function loadMyAchievements(): Promise<{ earned: MyCredential[]; progress: MyProgress[]; cohort: string | null }> {
  const me = await requireSession();
  if (!me) return { earned: [], progress: [], cohort: null };
  // Server-side gate: during the controlled demo only the whitelisted student
  // can read their achievements, regardless of whether they reach this action.
  if (!achievementsEnabledFor(me.id)) return { earned: [], progress: [], cohort: null };
  const admin = createAdminClient();

  const [{ data: creds }, { data: achievements }, ctx, { data: cohortMember }] = await Promise.all([
    admin
      .from("credentials")
      .select("credential_id, student_name, type, status, issued_at, revoked_at, revoke_reason, achievements(title, description, icon, tone)")
      .eq("user_id", me.id)
      .order("created_at", { ascending: false }),
    admin.from("achievements").select("id, type, title, description, icon, tone, requirements, enabled").eq("enabled", true),
    loadEvalCtx(admin, me.id),
    admin.from("cohort_members").select("cohorts(name)").eq("user_id", me.id).maybeSingle(),
  ]);
  const cohort = (cohortMember as { cohorts?: { name?: string } } | null)?.cohorts?.name ?? null;

  const earned: MyCredential[] = (creds ?? []).map((c) => {
    const a = Array.isArray(c.achievements) ? c.achievements[0] : c.achievements;
    return {
      credential_id: c.credential_id as string,
      student_name: (c.student_name as string) ?? "",
      type: c.type as MyCredential["type"],
      status: c.status as MyCredential["status"],
      title: (a?.title as string) ?? "",
      description: (a?.description as string) ?? null,
      icon: (a?.icon as string) ?? null,
      tone: (a?.tone as string) ?? "lime",
      issued_at: (c.issued_at as string) ?? null,
      revoked_at: (c.revoked_at as string) ?? null,
      revoke_reason: (c.revoke_reason as string) ?? null,
      cohort,
    };
  });

  const earnedTitles = new Set(earned.filter((e) => e.type === "badge").map((e) => e.title));
  const progress: MyProgress[] = (achievements ?? [])
    .filter((a) => a.type === "badge" && (a.requirements as { kind?: string })?.kind !== "membership")
    .map((a) => {
      const r = evaluate((a.requirements ?? {}) as AchievementRequirement, ctx);
      return {
        id: a.id as string,
        type: "badge",
        title: a.title as string,
        description: (a.description as string) ?? null,
        icon: (a.icon as string) ?? null,
        tone: (a.tone as string) ?? "lime",
        earned: earnedTitles.has(a.title as string),
        status: earnedTitles.has(a.title as string) ? "earned" : "locked",
        progress: r.reason,
      };
    });

  return { earned, progress, cohort };
}

/**
 * The student's OWN credential by opaque id, for the dedicated detail page.
 * Enforces the one-student demo gate and ownership server-side (a student can
 * never load another student's credential by guessing the id).
 */
export async function loadMyCredential(credentialId: string): Promise<MyCredential | null> {
  const me = await requireSession();
  if (!me) return null;
  if (!achievementsEnabledFor(me.id)) return null;
  const admin = createAdminClient();
  const { data } = await admin
    .from("credentials")
    .select("credential_id, student_name, type, status, issued_at, revoked_at, revoke_reason, achievements(title, description, icon, tone), profiles(roll_number, cohort_members(cohorts(name)))")
    .eq("credential_id", credentialId)
    .eq("user_id", me.id)
    .maybeSingle();
  if (!data) return null;
  const a = Array.isArray(data.achievements) ? data.achievements[0] : data.achievements;
  const profile = (data as { profiles?: { cohort_members?: { cohorts?: { name?: string } }[] } }).profiles;
  const cm = profile?.cohort_members;
  const cohort = (Array.isArray(cm) ? cm[0] : cm)?.cohorts?.name ?? null;
  return {
    credential_id: data.credential_id as string,
    student_name: (data.student_name as string) ?? "",
    type: data.type as MyCredential["type"],
    status: data.status as MyCredential["status"],
    title: (a?.title as string) ?? "",
    description: (a?.description as string) ?? null,
    icon: (a?.icon as string) ?? null,
    tone: (a?.tone as string) ?? "lime",
    issued_at: (data.issued_at as string) ?? null,
    revoked_at: (data.revoked_at as string) ?? null,
    revoke_reason: (data.revoke_reason as string) ?? null,
    cohort,
  };
}

/** Signed download URL for the student's OWN issued certificate PDF. */
export async function downloadMyCertificate(credentialId: string): Promise<{ url: string | null; error: string | null }> {
  const me = await requireSession();
  if (!me) return { url: null, error: "Not signed in." };
  const admin = createAdminClient();
  const { data } = await admin
    .from("credentials")
    .select("pdf_storage_path, status")
    .eq("credential_id", credentialId)
    .eq("user_id", me.id)
    .maybeSingle();
  if (!data) return { url: null, error: "Not found." };
  if (data.status !== "issued" || !data.pdf_storage_path) return { url: null, error: "Certificate not yet issued." };
  const url = await credentialDownloadUrl(data.pdf_storage_path as string, 60 * 15);
  return { url, error: null };
}
