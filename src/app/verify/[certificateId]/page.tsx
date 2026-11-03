import type { Metadata } from "next";
import { createAdminClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/app-url";
import { SiteFooter } from "@/components/site/site-footer";
import { ShieldCheck, ShieldX, HelpCircle, Share2 } from "lucide-react";

const INSTITUTION = "VIBHA School of Psychology";

type Credential = {
  credential_id: string;
  student_name: string;
  status: string;
  issued_at: string | null;
  revoked_at: string | null;
  achievements: { title: string | null; icon: string | null } | { title: string | null; icon: string | null }[] | null;
};

async function loadCredential(certificateId: string): Promise<Credential | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("credentials")
    .select("credential_id, student_name, status, issued_at, revoked_at, achievements(title, icon)")
    .eq("credential_id", certificateId)
    .maybeSingle();
  return (data as Credential) ?? null;
}

function achievementOf(cred: Credential): { title: string | null; icon: string | null } {
  const a = Array.isArray(cred.achievements) ? cred.achievements[0] : cred.achievements;
  return a ?? { title: null, icon: null };
}

/**
 * Open Graph + Twitter metadata for the public credential link. The thumbnail
 * and description never include the student's name — only the institution,
 * credential title and status — so LinkedIn previews carry no personal data.
 */
export async function generateMetadata({ params }: { params: Promise<{ certificateId: string }> }): Promise<Metadata> {
  const { certificateId } = await params;
  const cred = await loadCredential(certificateId);
  const title = achievementOf(cred ?? ({ achievements: null } as Credential)).title ?? "Credential";
  const revoked = cred?.status === "revoked";
  const base = appUrl();
  const url = `${base}/verify/${certificateId}`;
  const titleStr = revoked ? `${title} — Revoked` : `${title} — ${INSTITUTION}`;
  const description = "A verified credential issued by VIBHA School of Psychology.";

  return {
    title: titleStr,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: titleStr,
      description,
      url,
      type: "website",
      siteName: INSTITUTION,
      images: [{ url: `${base}/verify/${certificateId}/og`, width: 1200, height: 627, alt: titleStr }],
    },
    twitter: {
      card: "summary_large_image",
      title: titleStr,
      description,
      images: [`${base}/verify/${certificateId}/og`],
    },
  };
}

export default async function VerifyCertificatePage({ params }: { params: Promise<{ certificateId: string }> }) {
  const { certificateId } = await params;
  const cred = await loadCredential(certificateId);

  if (!cred) {
    return (
      <div className="flex min-h-screen flex-col bg-background px-5">
        <main className="flex flex-1 items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border-2 border-foreground bg-card p-6 text-center hard-shadow-md">
            <HelpCircle className="mx-auto size-10 text-muted-foreground" aria-hidden />
            <p className="mt-3 text-h2">Invalid credential</p>
            <p className="mt-2 text-small text-muted-foreground">This credential could not be verified. Check the link or contact the issuing institution.</p>
          </div>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const a = achievementOf(cred);
  const title = a.title ?? INSTITUTION;
  const verified = cred.status === "issued";
  const revoked = cred.status === "revoked";
  const shareUrl = `${appUrl()}/verify/${cred.credential_id}`;

  return (
    <div className="flex min-h-screen flex-col bg-background px-5">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center py-10">
        <div className="overflow-hidden rounded-2xl border-2 border-foreground bg-card hard-shadow-lg">
          {/* brand band */}
          <div className="flex items-center justify-between gap-3 bg-brand px-6 py-4 text-brand-foreground">
            <p className="text-eyebrow">{INSTITUTION}</p>
            {verified ? (
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
                <ShieldCheck className="size-4" aria-hidden /> Verified
              </span>
            ) : revoked ? (
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-3 py-1 text-xs font-bold text-destructive">
                <ShieldX className="size-4" aria-hidden /> Revoked
              </span>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-foreground bg-card px-3 py-1 text-xs font-bold">
                <HelpCircle className="size-4" aria-hidden /> Not issued
              </span>
            )}
          </div>

          <div className="h-1.5 w-full bg-primary" aria-hidden />

          <div className="space-y-4 px-6 py-8 text-center">
            <div className="mx-auto grid size-16 place-items-center rounded-2xl border-2 border-foreground bg-primary text-3xl" aria-hidden>
              {a.icon ?? "🎓"}
            </div>
            <p className="text-caption text-muted-foreground">This certifies that</p>
            <p className="text-h1 break-words">{cred.student_name}</p>
            <p className="text-caption text-muted-foreground">earned</p>
            <p className="text-h2">{title}</p>
            {verified && cred.issued_at ? (
              <p className="text-small text-muted-foreground">Issued {new Date(cred.issued_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>
            ) : null}
            {revoked && cred.revoked_at ? (
              <p className="text-small font-semibold text-destructive">Revoked {new Date(cred.revoked_at).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>
            ) : null}

            <div className="mx-auto flex max-w-sm flex-col gap-2 rounded-xl border-2 border-foreground/20 bg-muted/50 p-3 text-left">
              <p className="text-eyebrow text-link">Credential ID</p>
              <p className="break-all font-mono text-[0.65rem] text-muted-foreground">{cred.credential_id}</p>
            </div>

            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground hard-shadow-xs hover:-translate-y-0.5 hover:hard-shadow-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
            >
              <Share2 className="size-4" aria-hidden /> Share on LinkedIn
            </a>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
