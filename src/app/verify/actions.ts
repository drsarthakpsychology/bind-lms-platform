"use server";

import { createAdminClient } from "@/lib/supabase/server";

function extractCredentialId(input: string): string | null {
  const m = input.match(/\/verify\/([a-f0-9]{64})/i);
  if (m) return m[1].toLowerCase();
  if (/^[a-f0-9]{64}$/i.test(input)) return input.toLowerCase();
  return null;
}

/**
 * Resolves a roll number, credential ID, or verification URL to the credential's
 * public page. A roll number resolves to the student's membership credential
 * (the primary identity credential), falling back to their latest issued badge.
 */
export async function resolveVerification(input: string): Promise<{ url: string | null; error: string | null }> {
  const q = input.trim();
  if (!q) return { url: null, error: "Enter a roll number, credential ID or verification URL." };

  // Roll number → the student's membership credential.
  if (/^VIBHA-\d+$/i.test(q)) {
    const roll = q.toUpperCase();
    const admin = createAdminClient();
    const { data: profile } = await admin.from("profiles").select("id").eq("roll_number", roll).maybeSingle();
    if (!profile) return { url: null, error: `No credential found for roll number ${roll}.` };

    const { data: creds } = await admin
      .from("credentials")
      .select("credential_id, achievements(slug)")
      .eq("user_id", profile.id)
      .order("issued_at", { ascending: false });

    const membership = (creds ?? []).find((c) => {
      const a = Array.isArray(c.achievements) ? c.achievements[0] : c.achievements;
      return (a as { slug?: string } | undefined)?.slug === "membership-vibha-member";
    });
    const target = membership ?? (creds ?? [])[0];
    if (!target) return { url: null, error: `No credential found for roll number ${roll}.` };
    return { url: `/verify/${target.credential_id}`, error: null };
  }

  // Credential ID or verification URL.
  const id = extractCredentialId(q);
  if (id) return { url: `/verify/${id}`, error: null };

  return { url: null, error: "Enter a valid roll number (VIBHA-000000), credential ID, or verification URL." };
}
