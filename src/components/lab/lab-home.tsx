"use client";

import * as React from "react";
import { Baby, Brain, Eye, Lightbulb, Microscope, Sparkles, Users } from "lucide-react";
import { BackLink, NextStep, PageFrame, Row, RowList, Section, EmptyLine } from "@/components/ds";
import { emptyState, istToday, labRechecksDue, type LearnState } from "@/lib/learn/engine";
import { initLearnStore, useLearnState } from "@/lib/learn/store";
import type { LabExperiment } from "@/lib/lab/experiments";
import { WEB_EXPERIMENTS as ALL } from "@/lib/lab/experiments3";
import { STAGES } from "@/lib/lab/practical";
import { oldChangeRun } from "@/lib/lab/practicals/change";
import { labKind, PRACTICALS, type LabKind } from "@/lib/lab/practicals";
import { labEntryLight } from "@/lib/lab/entry-light";
import type { CaseSummary } from "@/lib/casebook/types";
import { CasebookShelf } from "@/components/casebook/casebook-shelf";

const EMPTY = emptyState();
const AREA_ICON = { Memory: Brain, Attention: Eye, Perception: Eye, Learning: Sparkles, Thinking: Lightbulb, Methods: Microscope, Development: Baby, Social: Users } as const;

/** The single next step: a due re-check first, then the next experiment not yet done. */
function nextStep(st: LearnState, caseTitles: Record<string, string>, WEB_EXPERIMENTS: LabExperiment[], hidden: readonly string[]): { href: string; title: string; why: string; recheck: boolean } | null {
  const due = labRechecksDue(st, istToday()).filter((k) => !hidden.includes(k));
  if (due.length) {
    const e = due.map((k) => labEntryLight(k, caseTitles)).find((x) => x !== null);
    if (e) return { href: e.recheckHref, title: `${e.kind === "case" ? "Play again" : "Re-check"}: ${e.title}`, why: `${e.kind === "case" ? "A quick round" : "Some quick questions"}. ${due.length > 1 ? `${due.length} re-checks are due.` : "Recalling it now makes it last."}`, recheck: true };
  }
  // A practical that was started but not finished comes first, then the next practical, then the rest.
  const open = WEB_EXPERIMENTS.find((e) => labKind(e.id) === "practical" && st.lab[e.id]?.practical && (st.lab[e.id].practical?.stage ?? 0) < STAGES.length);
  if (open) return { href: `/games/lab/${open.id}`, title: open.title, why: "Pick up where you stopped.", recheck: false };
  const todo = WEB_EXPERIMENTS.find((e) => labKind(e.id) === "practical" && !st.lab[e.id]?.practical) ?? WEB_EXPERIMENTS.find((e) => !st.lab[e.id]);
  if (todo) return { href: `/games/lab/${todo.id}`, title: todo.title, why: todo.hook, recheck: false };
  return null;
}

function headline(e: LabExperiment, r: Record<string, number>, old = false): string | null {
  switch (e.id) {
    case "digit-span":
      return r.forward !== undefined ? `Forwards ${r.forward} · backwards ${r.backward}` : null;
    case "serial-position":
      return r.primacy !== undefined ? `Start ${r.primacy}% · middle ${r.middle}% · end ${r.recency}%` : null;
    case "stroop":
      return r.effect !== undefined ? `Clash cost ${r.effect} ms` : null;
    case "change-detection":
      return r.k !== undefined ? (old ? `About ${r.k} squares held, from an older version. Run it again for a new number` : `About ${r.k} squares held`) : null;
    case "muller-lyer":
      return r.finsOut !== undefined ? `Fooled by ${r.finsOut}%` : null;
    case "reaction-time":
      return r.slope !== undefined ? `${r.slope} ms per bit` : null;
    case "signal-detection":
      return r.dprime !== undefined ? `d\u2032 ${r.dprime}` : null;
    case "bias-spotter":
      return r.biasRight !== undefined ? `${r.biasRight} of ${r.of} traps named` : null;
    case "schedules":
      return r.tried ? `${r.tried} reward rules tried` : null;
    case "pavlov":
      return r.peak !== undefined ? `Peak ${r.peak} · back to ${r.recovery} after rest` : null;
    case "design-study":
      return r.final !== undefined ? `${r.final} of ${r.of} threats closed` : null;
    case "correlation-cause":
      return r.right !== undefined ? `${r.right} of ${r.of} headlines judged` : null;
    case "conservation":
      return r.stage !== undefined ? `${r.stage} of ${r.of} stages · ${r.reason} reasons` : null;
    case "attribution":
      return r.before !== undefined ? `${r.before}% person → ${r.after}% after facts` : null;
    default:
      return null;
  }
}

const GROUPS: { kind: LabKind; title: string; lead: string }[] = [
  { kind: "practical", title: "Practicals", lead: "Take part, name the design, work with your own data, do the statistics and write the report." },
  { kind: "experiment", title: "Experiments", lead: "Run it on yourself and read why it happens." },
  { kind: "exercise", title: "Method exercises", lead: "Judge designs, claims and cases. You pick answers here, you do not collect data." },
];

/** All six stages of a practical, start to finish. */
const PRACTICAL_MINUTES = 25;

/** What a practical row says on the right: how far the student has got. */
function practicalProgress(st: LearnState, id: string): string | null {
  const p = st.lab[id]?.practical;
  if (!p) return null;
  const stage = p.stage ?? 1;
  return stage >= STAGES.length ? "Report checked" : `Stage ${Math.min(stage + 1, STAGES.length)} of ${STAGES.length}`;
}

export function LabHome({ cases, serverState, save, hidden = [], showHidden = false }: { /** Experiments switched off for students. */ hidden?: readonly string[]; /** Admins still see them, marked. */ showHidden?: boolean; cases: CaseSummary[]; serverState: LearnState | null; save: (s: LearnState) => Promise<unknown> }) {
  initLearnStore(serverState, save);
  const st = useLearnState(serverState ?? EMPTY);
  const open = ALL.filter((e) => !hidden.includes(e.id));
  const WEB_EXPERIMENTS = showHidden ? ALL : open;
  const next = nextStep(st, Object.fromEntries(cases.map((c) => [c.id, c.title])), open, hidden);
  const doneCount = open.filter((e) => st.lab[e.id]).length;

  return (
    <PageFrame area="practise">
      <div className="flex min-w-0 flex-col gap-3">
        <BackLink href="/games">Games</BackLink>
        <header className="space-y-1">
          <h1 className="type-h1">Psychology Lab</h1>
          <p className="type-small text-muted-foreground">Be the participant first. Then be the experimenter.</p>
        </header>
      </div>

      {next ? (
        <NextStep
          label={next.recheck ? "Due now" : doneCount ? "Next" : "Start here"}
          title={next.title}
          sub={next.why}
          pct={(doneCount / Math.max(1, open.length)) * 100}
          pctLabel="Lab activities done"
          pctText={`${doneCount} of ${open.length} done`}
          href={next.href}
          action={next.recheck ? "Re-check" : "Open"}
        />
      ) : (
        <EmptyLine title="Everything is done, and nothing is due.">Re-checks show up here when they are due.</EmptyLine>
      )}

      {GROUPS.map((g) => {
        const order = (id: string) => PRACTICALS.findIndex((p) => p.id === id);
        // Practicals run in their teaching order; the rest keep their catalogue order.
        const items = WEB_EXPERIMENTS.filter((e) => labKind(e.id) === g.kind).sort((a, b) => (g.kind === "practical" ? order(a.id) - order(b.id) : a.num - b.num));
        if (!items.length) return null;
        return (
          <Section key={g.kind} title={g.title}>
            <p className="max-w-[65ch] type-small text-muted-foreground">{g.lead}</p>
            <RowList label={g.title}>
              {items.map((e) => {
                const r = st.lab[e.id];
                const Icon = AREA_ICON[e.area];
                const status = g.kind === "practical" ? practicalProgress(st, e.id) : r ? "Done" : null;
                const h = r ? headline(e, r.result, !r.practical || oldChangeRun(r.practical.measures)) : null;
                const off = hidden.includes(e.id);
                return <Row key={e.id} href={`/games/lab/${e.id}`} icon={<Icon />} title={e.title} meta={off ? "Hidden from students." : h ? `${e.hook} Last time: ${h}.` : e.hook} trailing={status ?? `${g.kind === "practical" ? PRACTICAL_MINUTES : e.minutes} min`} />;
              })}
            </RowList>
          </Section>
        );
      })}

      <CasebookShelf cases={cases} st={st} today={istToday()} />

      <p className="type-small text-muted-foreground">For learning, not diagnosis. One run is a rough measure.</p>
    </PageFrame>
  );
}
