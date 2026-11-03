"use client";

import Link from "next/link";
import { Award, Check, ExternalLink, GraduationCap, Lock, ShieldCheck, ShieldX, Clock } from "lucide-react";
import { Badge, BADGE_TONE } from "@/components/achievements/badge";
import { cn } from "@/lib/utils";
import type { MyCredential, MyProgress } from "./actions";

const STATUS_LABEL: Record<MyCredential["status"], string> = {
  draft: "Pending approval",
  approved: "Approved",
  issued: "Issued",
  revoked: "Revoked",
};

function fullIssueDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
}

export function AchievementsClient({ earned, progress, cohort }: { earned: MyCredential[]; progress: MyProgress[]; cohort: string | null }) {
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
                <Link
                  href={`/achievements/${b.credential_id}`}
                  className="group flex w-full items-center gap-4 rounded-2xl border-2 border-foreground bg-card p-5 transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
                >
                  <Badge icon={b.icon} tone={b.tone} size="md" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold leading-tight">{b.title}</span>
                    <span className="mt-1 block text-small text-muted-foreground">
                      {b.issued_at ? `Issued ${fullIssueDate(b.issued_at)}` : STATUS_LABEL[b.status]}
                    </span>
                    {cohort ? (
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border-2 border-foreground/15 bg-brand/10 px-2.5 py-1 text-[0.65rem] font-semibold text-foreground">
                        <GraduationCap className="size-3 text-link" aria-hidden /> Completed as part of {cohort}
                      </span>
                    ) : null}
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-link">
                      View credential <ExternalLink className="size-3" aria-hidden />
                    </span>
                  </span>
                </Link>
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
                <Link
                  href={`/achievements/${c.credential_id}`}
                  className="flex w-full flex-wrap items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-4 transition-[transform,box-shadow] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:hard-shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none"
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
                </Link>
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
    </div>
  );
}
