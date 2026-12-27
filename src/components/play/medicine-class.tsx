"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { ClassPage } from "@/lib/meds/classes";
import { DANGER_NAME, SECTION_NAMES } from "@/lib/meds/sections";
import { DangerSigns, Facts, Lines, MedFold, Part, Timeline, useOpenFromHash } from "@/components/meds/parts";
import { MedicineDiagram } from "@/components/meds/medicine-visuals";
import { GROUP_COLOR } from "@/lib/meds/colors";
import { HAS_VIEW_TRANSITION, PageMotion } from "@/components/ds";
import { WayBackLink } from "@/components/navigation/way-back";
import { cn } from "@/lib/utils";

/** One family of medicines: what they share, once, and a table that shows how they differ. */
export function MedicineClassView({ page, study = null }: { page: ClassPage; study?: { href: string; title: string } | null }) {
  useOpenFromHash();
  const cols = "md:grid md:grid-cols-[minmax(0,1.1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_minmax(0,1.2fr)_1.25rem] md:gap-x-5";
  return (
    <PageMotion>
      <div data-ds="page" className={cn(!HAS_VIEW_TRANSITION && "ds-page", "mx-auto flex w-full min-w-0 max-w-4xl flex-col gap-8")}>
        <div className="flex min-w-0 flex-col gap-2">
          <WayBackLink href="/practice/medicines" label="Medicines" icon={<ArrowLeft className="size-4 shrink-0" aria-hidden />} data-back className="-ml-2 inline-flex min-h-11 items-center gap-1.5 self-start rounded-lg px-2 type-small font-semibold text-muted-foreground outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" />
          <header className="ds-band ds-spine flex min-w-0 flex-col gap-2 !pl-6" style={{ "--spine": GROUP_COLOR[page.group] } as React.CSSProperties}>
            <h1 className="type-display ds-stroke [overflow-wrap:anywhere]">{page.name}</h1>
            <p className="type-reading">{page.line}</p>
          </header>
        </div>

        <DangerSigns id="warnings" title={DANGER_NAME} parts={page.danger} />

        <Part id="notice" title={SECTION_NAMES.notice}>
          <Lines items={page.notice} />
        </Part>

        <Part id="compare" title="How they differ">
          <div className="min-w-0">
            <div aria-hidden className={cn("hidden border-b border-[var(--ds-hairline)] pb-2 type-caption text-muted-foreground", cols)}>
              <span>Medicine</span>
              <span>Best known for</span>
              <span>Main problem</span>
              <span>Special check</span>
              <span />
            </div>
            <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-b border-[var(--ds-hairline)] max-md:border-t">
              {page.rows.map((r) => (
                <li key={r.id} className="min-w-0">
                  <Link href={`/practice/medicines/${r.id}`} className={cn("group/row -mx-2 flex min-h-14 min-w-0 flex-col gap-1 rounded-lg px-2 py-3 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)] md:items-center", cols)}>
                    <span className="flex min-w-0 items-center justify-between gap-3 type-body font-bold [overflow-wrap:anywhere]">
                      {r.name} <ArrowRight aria-hidden className="size-5 shrink-0 text-muted-foreground md:hidden" />
                    </span>
                    <Cell name="Best known for">{r.best}</Cell>
                    <Cell name="Main problem">{r.problem}</Cell>
                    <Cell name="Special check">{r.check}</Cell>
                    <ArrowRight aria-hidden className="hidden size-5 text-muted-foreground transition-transform duration-[var(--ds-state)] group-hover/row:translate-x-0.5 md:block" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </Part>

        <Part id="how-it-works" title={SECTION_NAMES["how-it-works"]}>
          <p className="max-w-[68ch] type-reading">{page.how}</p>
          {page.diagrams.map((d, k) => (
            <MedicineDiagram key={k} d={d} />
          ))}
        </Part>

        <Part id="timeline" title={SECTION_NAMES.timeline}>
          <Timeline steps={page.time} />
        </Part>

        <Part id="stopping" title="Stopping">
          <Lines items={page.stopping} />
        </Part>

        <div className="border-t border-foreground">
          {page.folds.map((f) => (
            <MedFold key={f.id} id={f.id} title={f.title} brief={f.brief}>
              {f.points.length ? <Lines items={f.points} /> : null}
              {f.facts.length ? <Facts rows={f.facts} /> : null}
            </MedFold>
          ))}
        </div>

        {study ? (
          <Link href={study.href} className="inline-flex min-h-11 items-center gap-1.5 self-start type-small font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            Learn it in Study: {study.title} <ArrowRight className="size-4 shrink-0" aria-hidden />
          </Link>
        ) : null}
      </div>
    </PageMotion>
  );
}

/** One cell: on phones the column's name sits before it. */
function Cell({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <span className="min-w-0 type-small [overflow-wrap:anywhere]">
      <span className="text-muted-foreground md:sr-only">{name}: </span>
      {children}
    </span>
  );
}
