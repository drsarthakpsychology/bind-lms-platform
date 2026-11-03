import type { Metadata } from "next";
import QRCode from "qrcode";
import { createAdminClient } from "@/lib/supabase/server";
import { appUrl } from "@/lib/app-url";
import { CertificatePreview } from "@/components/achievements/certificate-preview";
import { SiteFooter } from "@/components/site/site-footer";
import { HelpCircle, Share2 } from "lucide-react";

const INSTITUTION = "VIBHA School of Psychology";

type Achievement = { title: string | null; icon: string | null; tone: string | null };

type Credential = {
  credential_id: string;
  student_name: string;
  type: string;
  status: string;
  issued_at: string | null;
  revoked_at: string | null;
  achievements: Achievement | Achievement[] | null;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- nested cohort shape varies by relationship inference
  profiles: any;
};

async function loadCredential(certificateId: string): Promise<Credential | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("credentials")
    .select("credential_id, student_name, type, status, issued_at, revoked_at, achievements(title, icon, tone), profiles(roll_number, cohort_members(cohorts(name)))")
    .eq("credential_id", certificateId)
    .maybeSingle();
  return (data as Credential) ?? null;
}

function achievementOf(cred: Credential): Achievement {
  const a = Array.isArray(cred.achievements) ? cred.achievements[0] : cred.achievements;
  return a ?? { title: null, icon: null, tone: null };
}

function cohortOf(cred: Credential): string | null {
  const p = Array.isArray(cred.profiles) ? cred.profiles[0] : cred.profiles;
  const cm = p?.cohort_members;
  const member = Array.isArray(cm) ? cm[0] : cm;
  const cohorts = member?.cohorts;
  const c = Array.isArray(cohorts) ? cohorts[0] : cohorts;
  return c?.name ?? null;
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
      images: [{ url: `${base}/verify/${certificateId}/og`, secureUrl: `${base}/verify/${certificateId}/og`, width: 1200, height: 627, type: "image/png", alt: titleStr }],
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
  const shareUrl = `${appUrl()}/verify/${cred.credential_id}`;
  const qr = await QRCode.toDataURL(shareUrl, { width: 240, margin: 1, color: { dark: "#111111", light: "#ffffff" } });

  return (
    <div className="flex min-h-screen flex-col bg-background px-5">
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 py-10">
        <CertificatePreview
          recipient={cred.student_name}
          title={title}
          issuedAt={cred.issued_at}
          credentialId={cred.credential_id}
          icon={a.icon}
          tone={a.tone ?? "lime"}
          type={cred.type === "certificate" ? "certificate" : "badge"}
          status={cred.status as "issued" | "revoked" | "draft" | "approved"}
          cohort={cohortOf(cred)}
          qr={
            // eslint-disable-next-line @next/next/no-img-element -- QR data URL rendered at native size
            <img src={qr} width={120} height={120} alt="QR code linking to the verification page" />
          }
        />

        <div className="flex justify-center">
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground hard-shadow-xs hover:-translate-y-0.5 hover:hard-shadow-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
          >
            <Share2 className="size-4" aria-hidden /> Share on LinkedIn
          </a>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
