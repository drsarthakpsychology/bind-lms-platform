"use client";

import * as React from "react";
import { Award, Copy, Download, Link2, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { downloadMyCertificate } from "@/app/(dashboard)/achievements/actions";

const INSTITUTION = "VIBHA School of Psychology";

export type CredentialView = {
  credential_id: string;
  type: "badge" | "certificate";
  status: "draft" | "approved" | "issued" | "revoked";
  title: string;
  issued_at: string | null;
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
      className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 text-xs font-bold text-foreground hover:bg-muted"
    >
      <Copy className="size-3.5" aria-hidden /> {copied ? "Copied" : label}
    </button>
  );
}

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

export function ShareActions({ cred }: { cred: CredentialView }) {
  const url = verifyUrl(cred.credential_id);
  const [caption, setCaption] = React.useState(() => linkedInPost(cred.title, url));
  const [shareMsg, setShareMsg] = React.useState<string | null>(null);
  const [downloadMsg, setDownloadMsg] = React.useState<string | null>(null);

  const copyCaption = () => {
    navigator.clipboard
      .writeText(caption)
      .then(() => setShareMsg("Caption copied! Paste it into your LinkedIn post."))
      .catch(() => setShareMsg("Auto-copy failed — use Copy caption below, then paste it into LinkedIn."));
  };

  const fields: { key: string; label: string; value: string }[] = [
    { key: "name", label: "Name", value: cred.title },
    { key: "org", label: "Issuing organisation", value: INSTITUTION },
    { key: "date", label: "Issue date", value: issueMonthYear(cred.issued_at) },
    { key: "id", label: "Credential ID", value: cred.credential_id },
    { key: "url", label: "Credential URL", value: url },
  ];

  return (
    <div className="space-y-4">
      {/* primary share */}
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="lg">
          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}
            target="_blank"
            rel="noreferrer"
            onClick={copyCaption}
          >
            <Share2 className="size-4" aria-hidden /> Share on LinkedIn
          </a>
        </Button>
        <CopyButton value={url} label="Copy link" />
      </div>

      {shareMsg ? <p className="rounded-lg border-2 border-foreground/15 bg-muted/50 px-3 py-2 text-small font-semibold text-foreground">{shareMsg}</p> : null}

      {/* post preview */}
      <div className="space-y-2">
        <h3 className="text-caption font-bold uppercase tracking-wide text-muted-foreground">How it will look on LinkedIn</h3>
        <LinkedInPreview credentialId={cred.credential_id} title={cred.title} />
      </div>

      {/* caption */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-caption font-bold uppercase tracking-wide text-muted-foreground">Suggested caption</h3>
          <CopyButton value={caption} label="Copy caption" />
        </div>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={5}
          aria-label="Suggested LinkedIn caption"
          className="w-full resize-none rounded-lg border-2 border-foreground bg-card p-3 text-small font-medium leading-relaxed text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
        />
      </div>

      {/* secondary actions */}
      <div className="flex flex-wrap items-center gap-2 border-t-2 border-foreground/15 pt-4">
        <Button asChild size="sm" variant="brand">
          <a href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME" target="_blank" rel="noreferrer">
            <Award className="size-4" aria-hidden /> Add to LinkedIn profile
          </a>
        </Button>
        {cred.type === "certificate" && cred.status === "issued" ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={async () => {
              const r = await downloadMyCertificate(cred.credential_id);
              if (r.url) window.open(r.url, "_blank");
              else setDownloadMsg(r.error ?? "Couldn't prepare the download.");
            }}
          >
            <Download className="size-4" aria-hidden /> Download certificate
          </Button>
        ) : (
          <Button asChild size="sm" variant="outline">
            <a href={`${url}/badge`} download="badge.png">
              <Download className="size-4" aria-hidden /> Download badge
            </a>
          </Button>
        )}
      </div>
      {downloadMsg ? <p className="text-small font-semibold text-destructive">{downloadMsg}</p> : null}

      {/* add-to-profile details */}
      <details className="group rounded-xl border-2 border-foreground/15 bg-card">
        <summary className="flex cursor-pointer list-none items-center gap-2 px-4 py-3 text-small font-bold text-link">
          <Link2 className="size-4" aria-hidden /> Details for LinkedIn Licenses &amp; Certifications
        </summary>
        <ul className="space-y-2 px-4 pb-4">
          {fields.map((f) => (
            <li key={f.key} className="flex items-center gap-2 rounded-lg border-2 border-foreground/15 bg-background p-2.5">
              <div className="min-w-0 flex-1">
                <p className="text-eyebrow text-link">{f.label}</p>
                <p className="truncate text-small font-semibold text-foreground" title={f.value}>{f.value}</p>
              </div>
              <CopyButton value={f.value} />
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
