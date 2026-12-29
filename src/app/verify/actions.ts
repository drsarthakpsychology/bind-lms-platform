"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/app-url";

export type LookupCredential = {
  credential_id: string;
  title: string;
  category: "membership" | "badge" | "certificate";
  status: string;
  issued_at: string | null;
  verifyUrl: string;
};

export type ResolveResult =
  | { kind: "redirect"; url: string }
  | { kind: "list"; rollNumber: string; name: string; credentials: LookupCredential[] }
  | { kind: "error"; error: string };

function extractCredentialId(input: string): string | null {
  const m = input.match(/\/verify\/([a-f0-9]{64})/i);
  if (m) return m[1].toLowerCase();
  if (/^[a-f0-9]{64}$/i.test(input)) return input.toLowerCase();
  return null;
}

/**
 * Resolves a roll number, credential ID, or verification URL. A roll number
 * returns every issued/revoked credential for that student; a credential ID or
 * URL redirects to that single credential's page.
 */
export async function resolveVerification(input: string): Promise<ResolveResult> {
  const q = input.trim();
  if (!q) return { kind: "error", error: "Enter a roll number, credential ID or verification URL." };

  if (/^VIBHA-\d+$/i.test(q)) {
    const roll = q.toUpperCase();
    const admin = createAdminClient();
    const { data: profile } = await admin.from("profiles").select("id, name").eq("roll_number", roll).maybeSingle();
    if (!profile) return { kind: "error", error: `No credentials found for roll number ${roll}.` };

    const { data: creds } = await admin
      .from("credentials")
      .select("credential_id, type, status, issued_at, achievements(slug, title)")
      .eq("user_id", profile.id)
      .in("status", ["issued", "revoked"])
      .order("issued_at", { ascending: false, nullsFirst: false });

    const list: LookupCredential[] = (creds ?? []).map((c) => {
      const a = Array.isArray(c.achievements) ? c.achievements[0] : c.achievements;
      const slug = (a?.slug as string) ?? "";
      const category = c.type === "certificate" ? "certificate" : slug === "membership-vibha-member" ? "membership" : "badge";
      return {
        credential_id: c.credential_id as string,
        title: (a?.title as string) ?? "Credential",
        category,
        status: c.status as string,
        issued_at: (c.issued_at as string) ?? null,
        verifyUrl: `${appUrl()}/verify/${c.credential_id}`,
      };
    });

    if (!list.length) return { kind: "error", error: `No credentials found for roll number ${roll}.` };
    return { kind: "list", rollNumber: roll, name: (profile.name as string) || "Student", credentials: list };
  }

  const id = extractCredentialId(q);
  if (id) return { kind: "redirect", url: `/verify/${id}` };

  return { kind: "error", error: "Enter a valid roll number (VIBHA-000000), credential ID, or verification URL." };
}
