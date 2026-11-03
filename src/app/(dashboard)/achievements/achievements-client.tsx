"use client";

import * as React from "react";
import Link from "next/link";
import { Award, Check, Copy, Download, ExternalLink, Lock, Share2, ShieldCheck, ShieldX, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { downloadMyCertificate, type MyCredential, type MyProgress } from "./actions";

const INSTITUTION = "VIBHA School of Psychology";

const TONE: Record<string, string> = {
  lime: "bg-primary",
  blue: "bg-brand",
  ink: "bg-foreground",
  gold: "bg-primary",
  rose: "bg-brand",
};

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

/* ------------------------------ share: LinkedIn post ------------------------------ */

function ShareAsPost({ title, credentialId }: { title: string; credentialId: string }) {
  const url = verifyUrl(credentialId);
  const [post, setPost] = React.useState(() => linkedInPost(title, url));

  return (
    <div className="space-y-3 rounded-xl border-2 border-foreground bg-card p-4 hard-shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-h3">
          <Share2 className="size-4 text-link" aria-hidden /> Share as LinkedIn post
        </p>
      </div>
      <textarea
        value={post}
        onChange={(e) => setPost(e.target.value)}
        rows={6}
        aria-label="Suggested LinkedIn post"
        className="w-full resize-none rounded-lg border-2 border-foreground bg-background p-3 text-small font-medium leading-relaxed text-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
      />
      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm">
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
            <Share2 className="size-4" aria-hidden /> Open LinkedIn composer
          </a>
        </Button>
        <Button asChild size="sm" variant="brand">
          <a href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" aria-hidden /> Open
          </a>
        </Button>
        <CopyButton value={post} label="Copy post" />
      </div>
      <p className="text-caption text-muted-foreground">Paste the suggested text into the LinkedIn composer — the link preview (title, description and image) fills in automatically.</p>
    </div>
  );
}

/* --------------------------- share: add to LinkedIn profile --------------------------- */

function AddToProfile({ title, credentialId, issuedAt }: { title: string; credentialId: string; issuedAt: string | null }) {
  const url = verifyUrl(credentialId);
  const fields: { key: string; label: string; value: string }[] = [
    { key: "name", label: "Name", value: title },
    { key: "org", label: "Issuing organisation", value: INSTITUTION },
    { key: "date", label: "Issue date", value: issueMonthYear(issuedAt) },
    { key: "id", label: "Credential ID", value: credentialId },
    { key: "url", label: "Credential URL", value: url },
  ];

  return (
    <div className="space-y-4 rounded-xl border-2 border-foreground bg-card p-4 hard-shadow-sm">
      <p className="flex items-center gap-2 text-h3">
        <Award className="size-4 text-link" aria-hidden /> Add to LinkedIn profile
      </p>

      <ol className="space-y-2 text-small">
        <li className="flex gap-2">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand font-mono text-xs font-bold text-brand-foreground">1</span>
          <span>Open the LinkedIn certification form.</span>
        </li>
        <li className="flex gap-2">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand font-mono text-xs font-bold text-brand-foreground">2</span>
          <span>Enter the details below under <strong>Licenses &amp; Certifications</strong>.</span>
        </li>
        <li className="flex gap-2">
          <span className="grid size-5 shrink-0 place-items-center rounded-full bg-brand font-mono text-xs font-bold text-brand-foreground">3</span>
          <span>Save — the credential URL lets anyone verify it.</span>
        </li>
      </ol>

      <ul className="space-y-2">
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

      <div className="flex flex-wrap items-center gap-2">
        <Button asChild size="sm" variant="brand">
          <a href="https://www.linkedin.com/profile/add?startTask=CERTIFICATION_NAME" target="_blank" rel="noreferrer">
            <ExternalLink className="size-4" aria-hidden /> Open LinkedIn — Add certification
          </a>
        </Button>
      </div>
      <p className="text-caption text-muted-foreground">LinkedIn doesn&apos;t accept pre-filled certification fields — copy each value above and paste it into the form.</p>
    </div>
  );
}

/* ------------------------------ badge detail dialog ------------------------------ */

function CredentialDialog({ cred, onClose }: { cred: MyCredential; onClose: () => void }) {
  const isCert = cred.type === "certificate";
  const [msg, setMsg] = React.useState<string | null>(null);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <div className="mx-auto grid size-16 place-items-center rounded-2xl border-2 border-foreground text-3xl sm:mx-0">
            <span className={cn("grid size-full place-items-center rounded-2xl border-2 border-foreground", TONE[cred.tone] ?? TONE.lime)} aria-hidden>
              {cred.icon ?? "🎓"}
            </span>
          </div>
          <DialogTitle className="text-left">{cred.title}</DialogTitle>
          <DialogDescription className="text-left">
            {cred.description ?? "Earned credential"}
            {cred.status === "issued" && cred.issued_at ? ` · Issued ${fullIssueDate(cred.issued_at)}` : ""}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="rounded-xl border-2 border-foreground/20 bg-muted/50 p-3">
            <p className="text-eyebrow text-link">Credential ID</p>
            <p className="break-all font-mono text-[0.65rem] text-muted-foreground">{cred.credential_id}</p>
          </div>

          {isCert && cred.status === "issued" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                const r = await downloadMyCertificate(cred.credential_id);
                if (r.url) window.open(r.url, "_blank");
                else setMsg(r.error ?? "Couldn't prepare the download.");
              }}
            >
              <Download className="size-4" aria-hidden /> Download PDF
            </Button>
          )}
          {msg && <p className="text-small font-semibold text-destructive">{msg}</p>}

          <ShareAsPost title={cred.title} credentialId={cred.credential_id} />
          <AddToProfile title={cred.title} credentialId={cred.credential_id} issuedAt={cred.issued_at} />

          <div className="flex items-center gap-2">
            <Button asChild size="sm" variant="ghost">
              <a href={verifyUrl(cred.credential_id)} target="_blank" rel="noreferrer">
                <ExternalLink className="size-4" aria-hidden /> View public verification
              </a>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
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
      {/* hero */}
      <header className="space-y-3">
        <p className="text-eyebrow text-link">Your credentials</p>
        <h1 className="text-h1">Achievements</h1>
        <p className="text-small text-muted-foreground">Badges and certificates you&apos;ve earned — share them, and let anyone verify them from the public link.</p>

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
                  className="group flex w-full items-start gap-4 rounded-2xl border-2 border-foreground bg-card p-5 text-left transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <span className={cn("grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-foreground text-3xl", TONE[b.tone] ?? TONE.lime)} aria-hidden>
                    {b.icon ?? "🎓"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{b.title}</span>
                    {b.description ? <span className="mt-1 block text-small text-muted-foreground">{b.description}</span> : null}
                    <span className="mt-2 block text-xs font-semibold text-muted-foreground">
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
                    View &amp; share <ExternalLink className="size-3" aria-hidden />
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
            <li key={p.id} className="flex items-start gap-3 rounded-2xl border-2 border-foreground/30 bg-card/40 p-3">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border-2 border-foreground/30 text-lg", p.earned ? TONE[p.tone] ?? TONE.lime : "")} aria-hidden>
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

      {open ? <CredentialDialog cred={open} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}
