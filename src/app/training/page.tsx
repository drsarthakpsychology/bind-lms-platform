import type { Metadata } from "next";
import Link from "next/link";
import { appUrl } from "@/lib/app-url";
import { BRAND } from "@/lib/brand";
import { MODULES, DISCIPLINES, FACULTY_LEAD, FACULTY, COHORT, JOIN_STEPS, INCLUDED, STATS } from "@/components/home/content";

const TITLE = "Psychology Training | Practical Clinical Psychology Programme";
const DESCRIPTION =
  "A 16-week practical clinical psychology training programme in Ahmedabad and online. Interview real patients, learn the MSE, assessment and 18 therapies — supervised by psychiatrists.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${appUrl()}/training` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${appUrl()}/training`, siteName: BRAND.name, type: "website", locale: "en_IN" },
};

const highlights = STATS.slice(0, 6);

export default function TrainingPage() {
  return (
    <div className="bg-background">
      <main className="mx-auto w-full max-w-4xl space-y-12 px-5 py-10 sm:py-14">
        {/* hero */}
        <header className="space-y-4">
          <p className="text-eyebrow text-link">Psychology training</p>
          <h1 className="text-h1">Practise psychology with real patients, from day one.</h1>
          <p className="max-w-2xl text-body text-muted-foreground">
            A practical clinical psychology programme that takes you from theory to the therapy room. Interview patients yourself, write the case sheet, plan treatment and therapy, and have a psychiatrist correct your work.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/waitlist" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-7 text-base font-bold text-primary-foreground hard-shadow-sm hover:-translate-y-0.5 hover:hard-shadow-md">
              Request an invitation
            </Link>
            <Link href="/internships" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground bg-card px-7 text-base font-bold text-foreground hover:bg-muted">
              See the internship
            </Link>
          </div>
        </header>

        {/* quick facts */}
        <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {highlights.map((s) => (
            <div key={s.t} className="rounded-2xl border-2 border-foreground bg-card p-4 hard-shadow-sm">
              <p className="text-numeric text-2xl font-bold text-link">{s.n}</p>
              <p className="mt-1 text-caption text-muted-foreground">{s.t}</p>
            </div>
          ))}
        </section>

        {/* what's included */}
        <section className="space-y-3">
          <h2 className="text-h2">What you get</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {INCLUDED.map((i) => (
              <li key={i} className="rounded-2xl border-2 border-foreground/15 bg-card p-4 text-small font-semibold">{i}</li>
            ))}
          </ul>
        </section>

        {/* disciplines */}
        <section className="space-y-3">
          <h2 className="text-h2">Seven disciplines</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {DISCIPLINES.map((d) => (
              <li key={d.name} className="rounded-2xl border-2 border-foreground bg-card p-4">
                <p className="font-bold">{d.name}</p>
                <p className="mt-1 text-small text-muted-foreground">{d.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* curriculum */}
        <section className="space-y-3">
          <h2 className="text-h2">The curriculum — 18 modules</h2>
          <p className="text-small text-muted-foreground">{COHORT.label}, {COHORT.length}. In {COHORT.where}.</p>
          <ol className="space-y-2">
            {MODULES.map((m) => (
              <li key={m.n} className="flex gap-3 rounded-2xl border-2 border-foreground/15 bg-card p-3.5">
                <span className="font-mono text-sm font-bold text-link">{m.n}</span>
                <div className="min-w-0">
                  <p className="font-bold leading-tight">{m.title}</p>
                  <p className="mt-0.5 text-small text-muted-foreground">{m.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* faculty */}
        <section className="space-y-3">
          <h2 className="text-h2">Faculty</h2>
          <p className="text-small text-muted-foreground">{FACULTY_LEAD.name} — {FACULTY_LEAD.role}. {FACULTY_LEAD.text}</p>
          <ul className="grid gap-3 sm:grid-cols-2">
            {FACULTY.map((f) => (
              <li key={f.name} className="flex items-center gap-3 rounded-2xl border-2 border-foreground bg-card p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full border-2 border-foreground bg-primary font-bold">{f.initials}</span>
                <div className="min-w-0">
                  <p className="truncate font-bold">{f.name}</p>
                  <p className="text-caption text-muted-foreground">{f.role}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        {/* how to join */}
        <section className="space-y-3">
          <h2 className="text-h2">How to join</h2>
          <ol className="space-y-2">
            {JOIN_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-2xl border-2 border-foreground bg-card p-4">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-mono text-sm font-bold text-brand-foreground">{i + 1}</span>
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="mt-0.5 text-small text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/waitlist" className="inline-flex h-11 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-6 text-sm font-bold text-primary-foreground hard-shadow-sm hover:-translate-y-0.5 hover:hard-shadow-md">
            Request an invitation
          </Link>
        </section>
      </main>
    </div>
  );
}
