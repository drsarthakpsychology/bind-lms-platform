import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ExternalLink, ShieldCheck, ShieldX, Clock } from "lucide-react";
import { requireSession } from "@/lib/auth/guards";
import { achievementsEnabledFor } from "@/lib/achievements/access";
import { appUrl } from "@/lib/app-url";
import { CertificatePreview } from "@/components/achievements/certificate-preview";
import { ShareSection, AdditionalActions } from "@/components/achievements/share-actions";
import { loadMyCredential } from "../actions";

export const metadata: Metadata = { title: "Credential", robots: { index: false, follow: false } };

const INSTITUTION = "VIBHA School of Psychology";

function longDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export default async function CredentialPage({ params }: { params: Promise<{ credentialId: string }> }) {
  const me = await requireSession();
  if (!me) redirect("/login");
  if (!achievementsEnabledFor(me.id)) redirect("/dashboard");

  const { credentialId } = await params;
  const cred = await loadMyCredential(credentialId);
  if (!cred) notFound();

  const date = longDate(cred.issued_at);
  const verificationUrl = `${appUrl()}/verify/${cred.credential_id}`;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-10 px-4 py-6 sm:px-6 lg:py-10">
      <Link href="/achievements" className="inline-flex items-center gap-2 text-small font-bold text-link underline-offset-4 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Back to Achievements
      </Link>

      {/* 1 — Share first */}
      <section className="space-y-4 rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
        <ShareSection cred={cred} />
      </section>

      {/* 2 — More options */}
      <section className="space-y-4 rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
        <h2 className="text-h3">More options</h2>
        <AdditionalActions cred={cred} />
      </section>

      {/* 3 — Certificate + credential details */}
      <section className="space-y-4">
        <h2 className="text-h2">Your certificate</h2>
        <CertificatePreview
          recipient={cred.student_name || "Student"}
          title={cred.title}
          issuedAt={cred.issued_at}
          credentialId={cred.credential_id}
          icon={cred.icon}
          tone={cred.tone}
          type={cred.type}
          status={cred.status}
          cohort={cred.cohort}
        />

        <div className="rounded-2xl border-2 border-foreground bg-card p-5 sm:p-6">
          <h1 className="text-h2">{cred.title}</h1>
          {cred.description ? <p className="mt-2 text-small text-muted-foreground">{cred.description}</p> : null}
          <dl className="mt-4 grid gap-x-6 gap-y-3 sm:grid-cols-2">
            <div>
              <dt className="text-eyebrow text-link">Recipient</dt>
              <dd className="text-small font-semibold text-foreground">{cred.student_name || "—"}</dd>
            </div>
            <div>
              <dt className="text-eyebrow text-link">Issuing organisation</dt>
              <dd className="text-small font-semibold text-foreground">{INSTITUTION}</dd>
            </div>
            <div>
              <dt className="text-eyebrow text-link">Issue date</dt>
              <dd className="text-small font-semibold text-foreground">{date ?? "—"}</dd>
            </div>
            <div>
              <dt className="text-eyebrow text-link">Status</dt>
              <dd className="inline-flex items-center gap-1.5 text-small font-semibold text-foreground">
                {cred.status === "issued" ? (
                  <>
                    <ShieldCheck className="size-4 text-link" aria-hidden /> Verified
                  </>
                ) : cred.status === "revoked" ? (
                  <>
                    <ShieldX className="size-4 text-destructive" aria-hidden /> Revoked
                  </>
                ) : (
                  <>
                    <Clock className="size-4 text-muted-foreground" aria-hidden /> Pending
                  </>
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-eyebrow text-link">Credential ID</dt>
              <dd className="break-all font-mono text-[0.7rem] leading-relaxed text-muted-foreground">{cred.credential_id}</dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-eyebrow text-link">Verification URL</dt>
              <dd>
                <a href={verificationUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all font-mono text-[0.7rem] text-link underline-offset-4 hover:underline">
                  {verificationUrl} <ExternalLink className="size-3 shrink-0" aria-hidden />
                </a>
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
