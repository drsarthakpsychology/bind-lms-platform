import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/json-ld";
import { publicPageMeta } from "@/lib/seo/page-meta";
import { breadcrumbNode } from "@/lib/seo/structured-data";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TestRunner } from "@/components/free/test-runner";
import { FreeTest } from "@/components/front/pages/free-tools";
import { FRONT_LIVE } from "@/lib/front/live";
import { INSTRUMENTS, getInstrument } from "@/lib/free/tests";
import s from "@/components/free/free.module.css";

export function generateStaticParams() {
  return INSTRUMENTS.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const inst = getInstrument(id);
  if (!inst) return {};
  return publicPageMeta({
    title: `Free ${inst.name}: ${inst.short}`,
    description: `${inst.measures}. Takes about ${inst.minutes} ${inst.minutes === 1 ? "minute" : "minutes"}. Validated questionnaire, scored instantly and privately. A screening tool, not a diagnosis.`,
    path: `/free/tests/${inst.id}`,
  });
}

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inst = getInstrument(id);
  if (!inst) notFound();
  if (FRONT_LIVE) return <FreeTest inst={inst} live />;
  return (
    <>
      <JsonLd
        nodes={[
          breadcrumbNode([
            { name: "Free tools", path: "/free" },
            { name: inst.name, path: `/free/tests/${inst.id}` },
          ]),
        ]}
      />
      <section className={s.hero} style={{ paddingBottom: 32 }}>
        <div className={`${s.wrap} ${s.narrow}`}>
          <Link href="/free" className={s.tag} style={{ textDecoration: "none" }}>
            ← Free self-checks
          </Link>
          <h1 className={s.h1} style={{ fontSize: "clamp(1.9rem, 6vw, 3.2rem)" }}>
            {inst.short}
            <em> · {inst.name}</em>
          </h1>
          <p className={s.privacy}>
            <span aria-hidden>🔒</span> Private: your answers never leave this device.
          </p>
        </div>
      </section>
      <section className={s.section}>
        <div className={`${s.wrap} ${s.narrow}`}>
          <TestRunner id={inst.id} />
        </div>
      </section>
    </>
  );
}
