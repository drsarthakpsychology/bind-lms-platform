import type { Metadata } from "next";

import { PageFrame, Row, RowList, Section } from "@/components/ds";
import { CrisisLine } from "@/components/free/free-shell";
import free from "@/components/free/free.module.css";
import { CALM_TOOLS } from "@/lib/free/calm";
import { INSTRUMENTS } from "@/lib/free/tests";

export const metadata: Metadata = { title: "Look after yourself" };

/** Calm exercises and self-checks for a signed-in student, the same ones the app opens from Me. */
export default function CarePage() {
  return (
    <PageFrame title="Look after yourself" back={{ href: "/me", label: "Me" }} lead="Your answers stay on this device. Nobody at VIBHA sees them." area="me" width="reading">
      <Section id="calm" title="Calm">
        <RowList>
          {CALM_TOOLS.map((t) => (
            <Row key={t.id} href={`/me/care/${t.id}`} title={t.title} meta={t.minutes} />
          ))}
        </RowList>
      </Section>
      <Section id="checks" title="Self-checks">
        <RowList>
          {INSTRUMENTS.map((t) => (
            <Row key={t.id} href={`/me/care/${t.id}`} title={t.short} meta={t.measures} />
          ))}
        </RowList>
      </Section>
      <div className={free.inside}>
        <CrisisLine />
      </div>
    </PageFrame>
  );
}
