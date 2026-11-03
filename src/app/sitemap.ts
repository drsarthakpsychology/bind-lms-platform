import { appUrl as liveAppUrl } from "@/lib/app-url";
import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { getPolicies } from "@/lib/policies";
import { CALM_TOOLS } from "@/lib/free/calm";
import { INSTRUMENTS } from "@/lib/free/tests";

// The production custom domain. NEXT_PUBLIC_APP_URL must be set to this in
// Vercel (not the internal bind-lms-platform.vercel.app hostname), so search
// engines index the real URLs. The fallback is correct for local/dev.
const siteUrl = liveAppUrl();

/**
 * The public URLs. The LMS routes are noindexed and disallowed; the policy
 * pages, free tools and assessments are read from their content sources so the
 * sitemap never drifts from the files on disk. Public credential verification
 * pages (/verify/:id) are included only when an issuer has explicitly marked
 * the credential `is_public` — never by default.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/training`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/internships`, lastModified: new Date(), changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/waitlist`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/free`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.9 },
    { url: `${siteUrl}/free/help`, lastModified: new Date(), changeFrequency: "yearly", priority: 0.6 },
    ...INSTRUMENTS.map((i) => ({ url: `${siteUrl}/free/tests/${i.id}`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.7 })),
    ...CALM_TOOLS.map((c) => ({ url: `${siteUrl}/free/calm/${c.id}`, lastModified: new Date(), changeFrequency: "yearly" as const, priority: 0.6 })),
    { url: `${siteUrl}/policies`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.6 },
    ...getPolicies().map((p) => ({
      url: `${siteUrl}/policies/${p.meta.slug}`,
      lastModified: new Date(),
      changeFrequency: "yearly" as const,
      priority: 0.4,
    })),
  ];

  // Publicly indexable credential verification pages (is_public = true).
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("credentials")
      .select("credential_id, issued_at")
      .eq("status", "issued")
      .eq("is_public", true);
    for (const c of data ?? []) {
      entries.push({
        url: `${siteUrl}/verify/${c.credential_id}`,
        lastModified: c.issued_at ? new Date(c.issued_at) : new Date(),
        changeFrequency: "yearly",
        priority: 0.5,
      });
    }
  } catch {
    // If the DB is unreachable at build time, still emit the static pages.
  }

  return entries;
}
