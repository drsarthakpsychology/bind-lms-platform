"use client";

import * as React from "react";
import { AskHere } from "@/components/doubts/ask-here";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ListTree, Pill } from "lucide-react";
import type { Med } from "@/lib/meds/types";
import type { PageSection } from "@/lib/meds/page";
import { DangerSigns, Facts, Lines, MedFold, Part, Timeline, useOpenFromHash } from "@/components/meds/parts";
import { MedicineDiagram } from "@/components/meds/medicine-visuals";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { GROUP_COLOR } from "@/lib/meds/colors";
import { IconTile, HAS_VIEW_TRANSITION, PageMotion } from "@/components/ds";
import { WayBackLink } from "@/components/navigation/way-back";
import { cn } from "@/lib/utils";

/**
 * One medicine, for a psychology student: what it is for, danger signs, what
 * shows in a session, how long it takes, what to tell the family and what
 * makes it different are always open. Tests, mixes, pregnancy, stopping, how
 * it works and doses are folded, with one line showing. The sections come
 * from src/lib/meds/page.ts, the same plan the app draws.
 */
export function MedicinePage({ med, sections, family = null, related, study = null }: { med: Pick<Med, "id" | "name" | "group" | "cls" | "brands">; sections: PageSection[]; family?: { href: string; name: string } | null; related: { id: string; name: string; cls: string }[]; study?: { href: string; title: string } | null }) {
  const [index, setIndex] = React.useState(false);
  useOpenFromHash();
  const uses = sections.find((s) => s.id === "uses");
  const open = sections.filter((s) => s.open && s.id !== "uses");
  const folds = sections.filter((s) => !s.open);

  const link = "inline-flex min-h-11 items-center gap-1.5 self-start type-small font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring [overflow-wrap:anywhere]";

  return (
    <PageMotion>
      <div data-ds="page" className={cn(!HAS_VIEW_TRANSITION && "ds-page", "mx-auto w-full min-w-0 max-w-5xl")}>
        <WayBackLink href="/practice/medicines" label="Medicines" icon={<ArrowLeft className="size-4 shrink-0" aria-hidden />} data-back className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 type-small font-semibold text-muted-foreground outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring" />

        <div className="mt-2 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-x-12 lg:grid-cols-[minmax(0,1fr)_13rem]">
          <div className="flex min-w-0 flex-col gap-8">
            <header className="ds-band ds-spine flex min-w-0 items-center justify-between gap-4 !pl-6" style={{ "--spine": GROUP_COLOR[med.group] } as React.CSSProperties}>
              <div className="flex min-w-0 flex-col gap-2">
                <p className="type-pix text-link [overflow-wrap:anywhere]">{med.cls}</p>
                <h1 className="type-display ds-stroke [overflow-wrap:anywhere]">{med.name}</h1>
                <p className="type-small text-muted-foreground [overflow-wrap:anywhere]">Brands in India: {med.brands.join(", ")}</p>
                {uses ? (
                  <p id="uses" data-section="uses" className="type-reading [overflow-wrap:anywhere]">
                    <span className="font-semibold">For: </span>
                    {uses.brief}
                  </p>
                ) : null}
              </div>
              <IconTile className="max-sm:hidden">
                <Pill />
              </IconTile>
            </header>

            {/* Phones: the sections, one tap away. */}
            <div className="sticky top-0 z-20 -my-4 flex bg-background/95 py-1 backdrop-blur lg:hidden">
              <button type="button" onClick={() => setIndex(true)} aria-haspopup="dialog" className="-ml-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 type-small font-semibold outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
                <ListTree className="size-5 shrink-0" aria-hidden /> On this page
              </button>
            </div>

            {open.map((s) =>
              s.id === "warnings" ? (
                <DangerSigns key={s.id} id={s.id} title={s.title} parts={s.parts} />
              ) : (
                <Part key={s.id} id={s.id} title={s.title}>
                  {s.id === "timeline" ? <Timeline steps={s.steps} /> : <Lines items={s.points} />}
                </Part>
              ),
            )}

            <div className="border-t border-foreground">
              {folds.map((s) => (
                <MedFold key={s.id} id={s.id} title={s.title} brief={s.brief}>
                  <FoldBody s={s} />
                </MedFold>
              ))}
            </div>

            <AskHere place={{ at: "medicine", page: med.name }} />

            <nav aria-label="Related" className="flex min-w-0 flex-col gap-3">
              {family ? (
                <Link href={family.href} className={link}>
                  Compare the whole family: {family.name} <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              ) : null}
              {study ? (
                <Link href={study.href} className={link}>
                  Learn it in Study: {study.title} <ArrowRight className="size-4 shrink-0" aria-hidden />
                </Link>
              ) : null}
              {related.length ? (
                <ul aria-label="Similar medicines" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
                  {related.map((r) => (
                    <li key={r.id} className="min-w-0">
                      <Link href={`/practice/medicines/${r.id}`} className="group/rel -mx-2 flex min-h-14 min-w-0 items-center gap-4 rounded-lg px-2 py-2 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="type-body font-semibold [overflow-wrap:anywhere]">{r.name}</span>
                          <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{r.cls}</span>
                        </span>
                        <ArrowRight aria-hidden className="size-5 shrink-0 text-muted-foreground transition-transform duration-[var(--ds-state)] group-hover/rel:translate-x-0.5" />
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </nav>
          </div>

          <nav aria-label="On this page" className="hidden lg:block">
            <div className="sticky top-24 flex flex-col gap-1">
              <p className="mb-1 type-caption text-muted-foreground">On this page</p>
              {sections.map((s) => (
                <a key={s.id} href={`#${s.id}`} className="-mx-2 rounded-lg px-2 py-1.5 type-small text-muted-foreground outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
                  {s.title}
                </a>
              ))}
            </div>
          </nav>
        </div>

        <MobileBottomSheet open={index} onOpenChange={setIndex} title="On this page" className="mx-auto max-w-xl">
          <ul className="flex flex-col divide-y divide-[var(--ds-hairline)]">
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} onClick={() => setIndex(false)} className="flex min-h-12 items-center rounded-lg type-body font-semibold outline-none focus-visible:ring-2 focus-visible:ring-ring">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </MobileBottomSheet>
      </div>
    </PageMotion>
  );
}

function FoldBody({ s }: { s: PageSection }) {
  switch (s.id) {
    case "groups":
      return <Facts rows={s.facts} />;
    case "monitoring":
      return (
        <>
          <Lines items={s.points} />
          {s.diagrams.map((d, k) => (
            <MedicineDiagram key={k} d={d} />
          ))}
        </>
      );
    case "how-it-works":
      return (
        <>
          {s.plain ? <p className="type-reading">{s.plain}</p> : null}
          {s.diagrams.map((d, k) => (
            <MedicineDiagram key={k} d={d} />
          ))}
          <div className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
            <h3 className="type-caption text-muted-foreground">In clinical words</h3>
            <p className="mt-1 max-w-[68ch] type-body">{s.clinician}</p>
          </div>
        </>
      );
    case "doses":
      return (
        <>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {s.doses.map((d) => (
              <li key={`${d.amount}-${d.label}`} className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-x-6 gap-y-1 py-4 sm:grid-cols-[11rem_minmax(0,1fr)]">
                <span className="flex min-w-0 flex-col">
                  <span className="type-body font-bold type-num">{d.amount}</span>
                  <span className="type-small text-muted-foreground">{d.label}</span>
                </span>
                <span className="flex min-w-0 flex-col gap-1">
                  <span className="type-small font-semibold">{d.use}</span>
                  <span className="type-body">{d.student}</span>
                  <span className="type-small text-muted-foreground">Full dose range: {d.clinician}</span>
                </span>
              </li>
            ))}
          </ul>
          <Facts rows={[{ label: "Forms", text: s.forms }]} />
          <p className="max-w-[68ch] type-caption text-muted-foreground">{s.note}</p>
        </>
      );
    default:
      return <Lines items={s.points} />;
  }
}
