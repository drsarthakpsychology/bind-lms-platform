import type { Metadata } from "next";
import Link from "next/link";
import { appUrl } from "@/lib/app-url";
import { BRAND } from "@/lib/brand";
import { COHORT, WHO_FOR, PATIENT_FACTS, PATIENT_STEPS, JOIN_STEPS, INCLUDED, BEYOND, FACULTY_LEAD } from "@/components/home/content";

const TITLE = "Psychology Internships in India | Clinical Internship with Real Patients";
const DESCRIPTION =
  "A supervised clinical psychology internship (90–400+ hours) in Ahmedabad and online. Interview real patients, learn the MSE and assessment, and earn an internship letter — supervised by psychiatrists.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: `${appUrl()}/internships` },
  openGraph: { title: TITLE, description: DESCRIPTION, url: `${appUrl()}/internships`, siteName: BRAND.name, type: "website", locale: "en_IN" },
};

export default function InternshipsPage() {
  return (
    <div className="bg-background">
      <main className="mx-auto w-full max-w-4xl space-y-12 px-5 py-10 sm:py-14">
        {/* hero */}
        <header className="space-y-4">
          <p className="text-eyebrow text-link">Psychology internships</p>
          <h1 className="text-h1">A clinical psychology internship where you see real patients.</h1>
          <p className="max-w-2xl text-body text-muted-foreground">
            {COHORT.hours} of supervised clinical practice. Interview patients yourself, write the case sheet, plan treatment and therapy — with psychiatrists checking your work — and finish with an internship letter.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/waitlist" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-7 text-base font-bold text-primary-foreground hard-shadow-sm hover:-translate-y-0.5 hover:hard-shadow-md">
              Apply for the internship
            </Link>
            <Link href="/training" className="inline-flex h-12 items-center gap-2 rounded-full border-2 border-foreground bg-card px-7 text-base font-bold text-foreground hover:bg-muted">
              See the full training programme
            </Link>
          </div>
        </header>

        {/* quick facts */}
        <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PATIENT_FACTS.map((f) => (
            <div key={f.k} className="rounded-2xl border-2 border-foreground bg-card p-4 hard-shadow-sm">
              <p className="text-eyebrow text-link">{f.k}</p>
              <p className="mt-1 text-small font-semibold">{f.v}</p>
            </div>
          ))}
        </section>

        {/* who it's for */}
        <section className="space-y-3">
          <h2 className="text-h2">Who can apply</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {WHO_FOR.map((w) => (
              <li key={w.title} className="rounded-2xl border-2 border-foreground bg-card p-4">
                <p className="font-bold">{w.title}</p>
                <p className="mt-1 text-small text-muted-foreground">{w.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* how it works */}
        <section className="space-y-3">
          <h2 className="text-h2">How the internship works</h2>
          <ol className="space-y-2">
            {PATIENT_STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-3 rounded-2xl border-2 border-foreground bg-card p-4">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-brand font-mono text-sm font-bold text-brand-foreground">{i + 1}</span>
                <div>
                  <p className="font-bold">{s.title}</p>
                  <p className="mt-0.5 text-small text-muted-foreground">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* what you'll learn */}
        <section className="space-y-3">
          <h2 className="text-h2">What you will learn</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {INCLUDED.map((i) => (
              <li key={i} className="rounded-2xl border-2 border-foreground/15 bg-card p-4 text-small font-semibold">{i}</li>
            ))}
          </ul>
        </section>

        {/* what you get */}
        <section className="space-y-3">
          <h2 className="text-h2">What you finish with</h2>
          <ul className="grid gap-3 sm:grid-cols-2">
            {BEYOND.slice(0, 6).map((b) => (
              <li key={b.title} className="rounded-2xl border-2 border-foreground bg-card p-4">
                <p className="font-bold">{b.title}</p>
                <p className="mt-1 text-small text-muted-foreground">{b.text}</p>
              </li>
            ))}
          </ul>
          <p className="text-small text-muted-foreground">
            Supervised by {FACULTY_LEAD.name}, {FACULTY_LEAD.role}.
          </p>
        </section>

        {/* how to apply */}
        <section className="space-y-3">
          <h2 className="text-h2">How to apply</h2>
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
            Apply for the internship
          </Link>
        </section>
      </main>
    </div>
  );
}
