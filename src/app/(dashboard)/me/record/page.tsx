import type { Metadata } from "next";
import { Download } from "lucide-react";

import { EmptyLine, PageFrame, Section } from "@/components/ds";
import { primaryButton } from "@/components/ds/parts";
import { requireSession } from "@/lib/auth/guards";
import { clinicDb } from "@/lib/clinic/db";
import { loadCourseRecord } from "@/lib/course-end/record";
import { recordLines } from "@/lib/course-end/words";
import { longDate } from "@/lib/certificates/kinds";

export const metadata: Metadata = { title: "My record" };
export const dynamic = "force-dynamic";

const recordNow = (userId: string) => loadCourseRecord(clinicDb(), userId, Date.now());

/** My record: what the student did on the course, on one page, and the same page as a PDF to print. */
export default async function MyRecordPage() {
  const me = await requireSession();
  if (!me) return null;
  const r = await recordNow(me.id).catch(() => null);
  if (!r) {
    return (
      <PageFrame title="My record" back={{ href: "/progress", label: "My progress" }} area="me">
        <EmptyLine title="Could not make your record">Refresh the page to try again.</EmptyLine>
      </PageFrame>
    );
  }
  const lines = recordLines(r);
  return (
    <PageFrame title="My record" back={{ href: "/progress", label: "My progress" }} lead={r.name} area="me" width="reading">
      <dl className="min-w-0 divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {lines.map((l) => (
          <div key={l.label} className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] items-baseline gap-4 py-3">
            <dt className="type-small text-muted-foreground [overflow-wrap:anywhere]">{l.label}</dt>
            <dd className="min-w-0 type-body font-semibold type-num [overflow-wrap:anywhere]">{l.value}</dd>
          </div>
        ))}
      </dl>
      {r.tests ? (
        <Section title="Tests passed">
          <p className="type-body [overflow-wrap:anywhere]">{r.tests.passed.join(", ")}</p>
        </Section>
      ) : null}
      {r.skills.length ? (
        <Section title="Skills practised">
          <p className="type-body [overflow-wrap:anywhere]">{r.skills.map((s) => s.name).join(", ")}</p>
        </Section>
      ) : null}
      <div className="flex min-w-0 flex-col gap-3">
        <a href="/api/me/record/pdf" download className={`${primaryButton} sm:self-start`}>
          <Download aria-hidden />
          Download PDF
        </a>
        <p className="type-small text-muted-foreground">Saved work up to {longDate(r.madeOn)}. The PDF has a blank line for a signature.</p>
      </div>
    </PageFrame>
  );
}
