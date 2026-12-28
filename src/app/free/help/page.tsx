import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { breadcrumbNode } from "@/lib/seo/structured-data";
import Link from "next/link";
import { CrisisLine } from "@/components/free/free-shell";
import { FreeHelp } from "@/components/front/pages/free-tools";
import { NOW, SOON, WHO } from "@/lib/free/help";
import { FRONT_LIVE } from "@/lib/front/live";
import s from "@/components/free/free.module.css";

export const metadata: Metadata = publicPageMeta({
  title: "Psychologist, psychiatrist or counsellor? A plain guide",
  description: "Who does what in mental health care in India, when to see each, and what to do in a crisis. Written by VIBHA School of Psychology.",
  path: "/free/help",
});

export default function HelpGuide() {
  if (FRONT_LIVE) return <FreeHelp live />;
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbNode([
            { name: "Free tools", path: "/free" },
            { name: "Who should you see?", path: "/free/help" },
          ]),
        ]}
      />
      <section className={s.hero}>
        <div className={s.wrap}>
          <Link href="/free" className={s.tag} style={{ textDecoration: "none" }}>
            ← Free tools
          </Link>
          <h1 className={s.h1}>
            Who should you see? <em>A plain guide.</em>
          </h1>
          <p className={s.lede}>Psychologist, psychiatrist or counsellor: what each one does, when to go, and what to do if it can&apos;t wait.</p>
        </div>
      </section>

      <section className={s.section}>
        <div className={s.wrap}>
          <ul className={s.cards}>
            {WHO.map((w, i) => (
              <li key={w.title} className={`${s.card} ${i === 0 ? s.cardInk : i === 1 ? s.cardLime : ""}`}>
                <span className={s.cardMeta}>{w.tag}</span>
                <h2 className={s.cardTitle}>{w.title}</h2>
                <ul className={`${s.ticks} ${s.cardText}`} style={{ display: "grid", gap: 4 }}>
                  {w.does.map((d) => (
                    <li key={d}>{d}</li>
                  ))}
                </ul>
                <p className={s.cardText}>
                  <b>See one for:</b> {w.when}
                </p>
              </li>
            ))}
          </ul>
          <p className={s.note}>
            Check a clinical psychologist&apos;s registration on the Rehabilitation Council of India (RCI) website. Many
            people start with whoever they can reach first; a good professional will refer you on if someone else fits
            better.
          </p>
        </div>
      </section>

      <section className={s.section} style={{ paddingTop: 0 }}>
        <div className={s.wrap}>
          <div className={s.cards}>
            <div className={s.box}>
              <h3>Book an appointment soon if…</h3>
              <ul className={s.ticks}>
                {SOON.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className={s.box} style={{ borderColor: "var(--red)" }}>
              <h3>Get help today if…</h3>
              <ul className={s.ticks}>
                {NOW.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </div>
          <div style={{ marginTop: 20 }}>
            <CrisisLine />
          </div>
          <div className={s.btnRow} style={{ marginTop: 24 }}>
            <Link href="/free#tests" className={`${s.btn} ${s.btnLime}`}>
              Take a free self-check
            </Link>
            <Link href="/free#calm" className={`${s.btn} ${s.btnWhite}`}>
              Try a calm exercise
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
