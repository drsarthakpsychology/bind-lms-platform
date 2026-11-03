"use client";

import * as React from "react";
import Link from "next/link";
import { Award, Check, Copy, Download, ExternalLink, Lock, Share2, ShieldCheck, ShieldX, Clock } from "lucide-react";
import { Badge, BADGE_TONE } from "@/components/achievements/badge";
import { CertificatePreview } from "@/components/achievements/certificate-preview";
import { CredentialWindow } from "@/components/achievements/credential-window";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { downloadMyCertificate, type MyCredential, type MyProgress } from "./actions";

const INSTITUTION = "VIBHA School of Psychology";

const STATUS_LABEL: Record<MyCredential["status"], string> = {
  draft: "Pending approval",
  approved: "Approved",
  issued: "Issued",
  revoked: "Revoked",
};

function verifyUrl(id: string) {
  return `${window.location.origin}/verify/${id}`;
}

function linkedInPost(title: string, url: string) {
  return `I'm proud to share that I've earned the "${title}" credential from ${INSTITUTION}. 🎓\n\nVerified here: ${url}\n\n#Psychology #MentalHealth #LifelongLearning`;
}

function issueMonthYear(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

function fullIssueDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

/* ----------------------------------- copy ----------------------------------- */

function CopyButton({ value, label = "Copy" }: { value: string; label?: string }) {
  const [copied, setCopied] = React.useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value);
          setCopied(true);
          setTimeout(() => setCopied(false), 1500);
        } catch {
          /* clipboard unavailable */
        }
      }}
      className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 text-xs font-bold text-foreground hover:bg-muted"
    >
      <Copy className="size-3.5" aria-hidden /> {copied ? "Copied" : label}
    </button>
  );
}

/* ------------------------- LinkedIn post preview ------------------------- */

/** Mirrors how LinkedIn renders the shared link: live thumbnail + title + description. */
function LinkedInPreview({ credentialId, title }: { credentialId: string; title: string }) {
  const url = verifyUrl(credentialId);
  return (
    <div className="overflow-hidden rounded-xl border-2 border-foreground bg-card">
      {/* eslint-disable-next-line @next/next/no-img-element -- dynamic OG image served at its native 1200×627 size */}
      <img
        src={`${url}/og`}
        alt={`${title} credential`}
        className="aspect-[1200/627] w-full border-b-2 border-foreground bg-brand object-cover"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
      />
      <div className="space-y-1 p-3">
        <p className="text-caption font-bold uppercase tracking-wide text-muted-foreground">vibhapsychology.com</p>
        <p className="text-small font-bold leading-snug">{title} — {INSTITUTION}</p>
        <p className="text-caption text-muted-foreground">A verified credential issued by {INSTITUTION}.</p>
      </div>
    </div>
  );
}

/* ------------------------------ share section ------------------------------ */

function ShareSection({ cred }: { cred: MyCredential }) {
  const url = verifyUrl(cred.credential_id);
  const [post, setPost] = React.useState(() => linkedInPost(cred.title, url));
  const [msg, setMsg] = React.useState<string | null>(null);

  const fields: { key: string; label: string; value: string }[] = [
    { key: "name", label: "Name", value: cred.title },
    { key: "org", label: "Issuing organisation", value: INSTITUTION },
    { key: "date", label: "Issue date", value: issueMonthYear(cred.issued_at) },
    { key: "id", label: "Credential ID", value: cred.credential_id },
    { key: "url", label: "Credential URL", value: url },
  ];

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <h3 className="flex items-center gap-2 text-h3">
          <Share2 className="size-4 text-link" aria-hidden /> Post on LinkedIn
        </h3>
        <LinkedInPreview credentialId={cred.credential_id} title={cred.title} />
        <textarea
          value={post}
          onChange={(e) => setPost(e.target.value)}
          rows={4}
          aria-label="Suggested LinkedIn post"
          className="w-full resize-none rounded-lg border-2 border-foreground bg-card p-3 text-small font-medium leading-relaxed text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
        />
        <div className="flex flex-wrap gap-2">
          <Button asChild size="sm">
            <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
              <Share2 className="size-4" aria-hidden /> Share on LinkedIn
            </a>
          </Button>
          <CopyButton value={post} label="Copy post" />
        </div>
      </div>

      <div className="space-y-2 border-t-2 border-foreground/15 pt-4">
        <h3 className="flex items-center gap-2 text-h3">
          <Award className="size-4 text-link" aria-hidden /> Add to profile
        </h3>
        <ul className="space-y-2">
          {fields.map((f) => (
            <li key={f.key} className="flex items-center gap-2 rounded-lg border-2 border-foreground/15 bg-card p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-eyebrow text-link">{f.label}</p>
                <p className="truncate text-small font-semibold text-foreground" title={f.value}>{f.value}</p>
              </div>
              <CopyButton value={f.value} />
            </li>
          ))}
        </ul>
        <Button asChild size="sm" variant="brand">
          <a href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME" target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" aria-hidden /> Add to LinkedIn
          </a>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2 border-t-2 border-foreground/15 pt-4">
        <Button asChild size="sm" variant="outline">
          <a href={`${url}/badge`} download="badge.png">
            <Download className="size-4" aria-hidden /> Download badge
          </a>
        </Button>
        <CopyButton value={url} label="Copy link" />
        <Button asChild size="sm" variant="ghost">
          <a href={url} target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" aria-hidden /> View verification
          </a>
        </Button>
      </div>

      {cred.type === "certificate" && cred.status === "issued" && (
        <div className="border-t-2 border-foreground/15 pt-4">
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={async () => {
              const r = await downloadMyCertificate(cred.credential_id);
              if (r.url) window.open(r.url, "_blank");
              else setMsg(r.error ?? "Couldn't prepare the download.");
            }}
          >
            <Download className="size-4" aria-hidden /> Download PDF
          </Button>
          {msg && <p className="mt-2 text-small font-semibold text-destructive">{msg}</p>}
        </div>
      )}
    </div>
  );
}

/* -------------------------------- main page -------------------------------- */

export function AchievementsClient({ earned, progress }: { earned: MyCredential[]; progress: MyProgress[] }) {
  const [open, setOpen] = React.useState<MyCredential | null>(null);
  const badges = earned.filter((e) => e.type === "badge");
  const certificates = earned.filter((e) => e.type === "certificate");
  const inProgress = progress.filter((p) => !p.earned).length;

  const stats = [
    { label: "Badges", value: badges.filter((b) => b.status === "issued").length },
    { label: "Certificates", value: certificates.filter((c) => c.status === "issued").length },
    { label: "In progress", value: inProgress },
  ];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-10 px-4 py-6 sm:px-6 lg:py-10">
      <header className="space-y-3">
        <p className="text-eyebrow text-link">Your credentials</p>
        <h1 className="text-h1">Achievements</h1>

        <dl className="grid grid-cols-3 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border-2 border-foreground bg-card p-4 text-center hard-shadow-sm">
              <dd className="text-numeric text-2xl font-bold text-link">{s.value}</dd>
              <dt className="mt-0.5 text-caption text-muted-foreground">{s.label}</dt>
            </div>
          ))}
        </dl>
      </header>

      {/* badges */}
      <section aria-labelledby="badges" className="space-y-3">
        <h2 id="badges" className="flex items-center gap-2 text-h2">
          <Award className="size-5 text-link" aria-hidden /> Module badges
        </h2>
        {badges.length ? (
          <ul className="grid gap-4 sm:grid-cols-2">
            {badges.map((b) => (
              <li key={b.credential_id}>
                <button
                  type="button"
                  onClick={() => setOpen(b)}
                  className="group flex w-full items-center gap-4 rounded-2xl border-2 border-foreground bg-card p-5 text-left transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <Badge icon={b.icon} tone={b.tone} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{b.title}</span>
                    <span className="mt-1 block text-small text-muted-foreground">
                      {b.issued_at ? `Issued ${fullIssueDate(b.issued_at)}` : STATUS_LABEL[b.status]}
                    </span>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-link">
                      View &amp; share <ExternalLink className="size-3" aria-hidden />
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-foreground/50 p-6 text-small text-muted-foreground">No badges yet — finish modules to earn them.</p>
        )}
      </section>

      {/* certificates */}
      <section aria-labelledby="certs" className="space-y-3">
        <h2 id="certs" className="flex items-center gap-2 text-h2">
          <ShieldCheck className="size-5 text-link" aria-hidden /> Course certificates
        </h2>
        {certificates.length ? (
          <ul className="space-y-3">
            {certificates.map((c) => (
              <li key={c.credential_id}>
                <button
                  type="button"
                  onClick={() => setOpen(c)}
                  className="flex w-full flex-wrap items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-4 text-left transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{c.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.issued_at ? `Issued ${fullIssueDate(c.issued_at)}` : "Pending"}
                      {c.revoked_at ? ` · Revoked ${fullIssueDate(c.revoked_at)}` : ""}
                    </p>
                  </div>
                  {c.status === "issued" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                      <ShieldCheck className="size-3.5" aria-hidden /> Issued
                    </span>
                  ) : c.status === "revoked" ? (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2.5 py-1 text-xs font-bold text-destructive">
                      <ShieldX className="size-3.5" aria-hidden /> Revoked
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full border-2 border-foreground bg-card px-2.5 py-1 text-xs font-bold">
                      <Clock className="size-3.5" aria-hidden /> {STATUS_LABEL[c.status]}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-link">
                    View <ExternalLink className="size-3" aria-hidden />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border-2 border-dashed border-foreground/50 p-6 text-small text-muted-foreground">No certificates yet.</p>
        )}
      </section>

      {/* progress */}
      <section aria-labelledby="progress" className="space-y-3">
        <h2 id="progress" className="flex items-center gap-2 text-h2">
          <Lock className="size-5 text-link" aria-hidden /> Up next
        </h2>
        <ul className="grid gap-2 sm:grid-cols-2">
          {progress.map((p) => (
            <li key={p.id} className="flex items-center gap-3 rounded-2xl border-2 border-foreground/30 bg-card/40 p-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border-2 border-foreground/30 text-lg", p.earned ? BADGE_TONE[p.tone] ?? BADGE_TONE.lime : "")} aria-hidden>
                {p.earned ? <Check className="size-4" aria-hidden /> : p.icon ?? "🔒"}
              </span>
              <div className="min-w-0">
                <p className="font-bold leading-tight">{p.title}</p>
                <p className="text-xs text-muted-foreground">{p.earned ? "Earned" : p.progress}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="text-xs text-muted-foreground">
        Credentials are verified against the live record at the link. Questions? <Link href="/doubts" className="underline underline-offset-4">Ask your admin</Link>.
      </p>

      <CredentialWindow open={!!open} onClose={() => setOpen(null)} title={open ? open.title : ""}>
        {open ? (
          <>
            <CertificatePreview
              recipient={open.student_name || "Student"}
              title={open.title}
              issuedAt={open.issued_at}
              credentialId={open.credential_id}
              icon={open.icon}
              tone={open.tone}
              type={open.type}
              status={open.status}
            />
            <ShareSection cred={open} />
          </>
        ) : null}
      </CredentialWindow>
    </div>
  );
}
