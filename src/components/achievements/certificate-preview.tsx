import type { ReactNode } from "react";
import { ShieldCheck, ShieldX, GraduationCap } from "lucide-react";
import { Badge } from "./badge";
import { BRAND } from "@/lib/brand";

/**
 * A designed digital credential — the certificate/badge a student actually
 * sees. Reused on the student's detail view and the public verification page
 * so the two always match. Presentational only (no client hooks).
 */

function longDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export function CertificatePreview({
  recipient,
  title,
  issuedAt,
  credentialId,
  icon,
  tone,
  type = "badge",
  status = "issued",
  qr,
  cohort,
}: {
  recipient: string;
  title: string;
  issuedAt: string | null;
  credentialId: string;
  icon: string | null;
  tone: string;
  type?: "badge" | "certificate";
  status?: "issued" | "revoked" | "draft" | "approved";
  qr?: ReactNode;
  cohort?: string | null;
}) {
  const verified = status === "issued";
  const revoked = status === "revoked";
  const date = longDate(issuedAt);
  const kind = type === "certificate" ? "Certificate of completion" : "Certificate of achievement";

  return (
    <div className="overflow-hidden rounded-2xl border-2 border-foreground bg-card hard-shadow-lg">
      {/* brand band */}
      <div className="flex items-center justify-between gap-3 bg-brand px-5 py-3 text-brand-foreground">
        <p className="text-eyebrow">VIBHA School of Psychology</p>
        {verified ? (
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-primary px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-primary-foreground">
            <ShieldCheck className="size-3" aria-hidden /> Verified
          </span>
        ) : revoked ? (
          <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-destructive">
            <ShieldX className="size-3" aria-hidden /> Revoked
          </span>
        ) : (
          <span className="rounded-full border-2 border-foreground bg-card px-2.5 py-0.5 text-[0.6rem] font-bold uppercase tracking-wide text-brand-foreground">Pending</span>
        )}
      </div>

      <div className="h-1.5 w-full bg-primary" aria-hidden />

      <div className="space-y-3 px-6 py-8 text-center">
        <Badge icon={icon} tone={tone} size="lg" className="mx-auto" />

        <p className="text-eyebrow text-link">{kind}</p>
        <p className="text-h1 break-words">{recipient}</p>
        <p className="text-caption text-muted-foreground">has successfully completed</p>
        <p className="text-h2 break-words">{title}</p>

        {cohort ? (
          <p className="inline-flex items-center gap-1.5 rounded-full border-2 border-foreground/15 bg-brand/10 px-3 py-1 text-caption font-semibold text-foreground">
            <GraduationCap className="size-3.5 text-link" aria-hidden /> as part of {cohort}
          </p>
        ) : null}
        <p className="text-caption text-muted-foreground">{BRAND.programme}</p>

        {date ? <p className="text-small text-muted-foreground">Issued {date}</p> : null}

        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
          <div className="w-full flex-1 rounded-xl border-2 border-foreground/15 bg-muted/40 p-3 text-left">
            <p className="text-eyebrow text-link">Credential ID</p>
            <p className="break-all font-mono text-[0.65rem] leading-relaxed text-muted-foreground">{credentialId}</p>
            <p className="mt-2 text-caption text-muted-foreground">Verify at vibhapsychology.com/verify</p>
          </div>
          {qr ? (
            <div className="shrink-0 rounded-xl border-2 border-foreground bg-white p-2">{qr}</div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
