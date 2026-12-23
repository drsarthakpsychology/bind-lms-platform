"use client";

import * as React from "react";
import { aboutOf } from "@/lib/soch/places";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ListChecks } from "lucide-react";
import { istToday, recordTest, type LearnState } from "@/lib/learn/engine";
import { getLearnState, initLearnStore, learnOwner, setLearnState, useLearnState } from "@/lib/learn/store";
import type { Card, Mcq } from "@/lib/study/types";
import type { ModuleTestGrade } from "@/lib/study/test-grade";
import { CardDeck, TestRunner, mcqKey, openTestOf } from "./interactive";
import { resumeOn } from "@/lib/study/open-test";
import { clearDraft, readDraft, writeDraft } from "@/lib/drafts/store";
import { historyFor, useHistoryPrefetch } from "@/lib/history/client";
import { checkpointKnown, checkpointRound } from "@/lib/study/checkpoints";
import { backLinkClass } from "@/components/design-system/back-link";
import { EndReaction, ScoreDial } from "@/components/reactions/graphics";
import { useUiV2 } from "@/components/ds/v2";
import { DrawnRule } from "@/components/motion/graphics";
import { BackLink, SuccessMark, HAS_VIEW_TRANSITION, PageMotion } from "@/components/ds";
import { cn } from "@/lib/utils";

/**
 * A checkpoint: case questions first (scored), then "say it out loud" cards.
 * Open any time; it works best after moving on from the sections it covers.
 */
export function CheckpointView({
  moduleId,
  moduleTitle,
  n,
  cpKey,
  covers,
  mcq,
  recall,
  then,
  serverState,
  save,
  grade,
}: {
  moduleId: string;
  moduleNum: number;
  moduleTitle: string;
  n: number;
  cpKey: string;
  covers: string[];
  mcq: Mcq[];
  recall: Card[];
  then: string;
  serverState: LearnState | null;
  save: (s: LearnState) => Promise<unknown>;
  /** Marks one sitting on the server: `mcq` comes without its answers. */
  grade: (moduleId: string, n: number, picks: Record<string, number>) => Promise<ModuleTestGrade>;
}) {
  initLearnStore(serverState, save);
  const v2 = useUiV2();
  const st = useLearnState(serverState ?? ({} as LearnState));
  const prev = st.study?.tests?.[cpKey];
  const [stage, setStage] = React.useState<"intro" | "mcq" | "cards" | "end">("intro");
  // Answer history (src/lib/history): a sitting asks questions not yet seen,
  // then missed ones, and never one already answered right.
  useHistoryPrefetch("study-check");
  const idOf = React.useCallback((m: Mcq) => mcqKey(cpKey, m), [cpKey]);
  const round = () => checkpointRound(mcq, idOf, historyFor("study-check"), Date.now(), Math.random);
  const [ordered, setOrdered] = React.useState(mcq);
  const [score, setScore] = React.useState<{ right: number; total: number } | null>(null);
  // Every case question is already right: straight to the cards, the score stays.
  const [allKnown, setAllKnown] = React.useState(false);
  // The page was closed in the middle: back to the same question, or the same card.
  const cardsKey = () => `cards:${learnOwner() ?? ""}:${cpKey}`;
  const [deck, setDeck] = React.useState<{ i: number; missed: number[] } | undefined>(undefined);
  const comeBack = React.useEffectEvent(() => {
    if (stage !== "intro") return;
    const open = openTestOf(cpKey);
    const back = open ? resumeOn(open, mcq, idOf, false) : null;
    if (back) {
      setOrdered(back.items);
      setStage("mcq");
      return;
    }
    const cards = readDraft<{ i: number; missed: number[]; score: { right: number; total: number } | null }>(cardsKey());
    if (!cards || !Number.isInteger(cards.i) || cards.i < 0 || cards.i > recall.length || !Array.isArray(cards.missed)) return;
    setDeck({ i: cards.i, missed: cards.missed });
    setScore(cards.score ?? null);
    setStage("cards");
  });
  React.useEffect(() => {
    const id = window.setTimeout(() => comeBack(), 0);
    return () => window.clearTimeout(id);
  }, []);
  // The case questions are marked: from here a closed page comes back to the cards.
  const mcqDone = (right: number, total: number) => {
    setScore({ right, total });
    if (recall.length) writeDraft(cardsKey(), { i: 0, missed: [], score: { right, total } });
  };
  const keepCards = (i: number, missed: number[]) => writeDraft(cardsKey(), { i, missed, score });
  const startMcq = () => {
    const next = round();
    if (!next.length) {
      const known = checkpointKnown(mcq, idOf, historyFor("study-check"));
      const s = getLearnState();
      // Answered right on another visit but never saved here: save it once.
      if (s && !s.study.tests[cpKey]) setLearnState(recordTest(s, cpKey, known.right, known.total, istToday()));
      setAllKnown(true);
      setScore(known);
      setStage(recall.length ? "cards" : "end");
      return;
    }
    setOrdered(next);
    setStage("mcq");
  };
  // The saved score is how many of ALL this checkpoint's questions are right now.
  const scoreOf = () => checkpointKnown(mcq, idOf, historyFor("study-check"));

  const mark = (_key: string, picks: Record<string, number>) => grade(moduleId, n, picks);

  const startCards = () => {
    if (!recall.length) return setStage("end");
    setDeck(undefined);
    keepCards(0, []);
    setStage("cards");
  };
  const deckDone = (knew: number, total: number) => {
    clearDraft(cardsKey());
    // A checkpoint with no case questions is scored on the cards.
    if (!mcq.length) {
      const s = getLearnState();
      if (s) setLearnState(recordTest(s, cpKey, knew, total, istToday()));
      setScore({ right: knew, total });
    }
    setStage("end");
  };

  // New design: plain page, one question per screen, the verdict as a full-width band.
  if (v2) {
    const lime =
      "inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-[var(--ds-radius)] border-2 border-foreground bg-primary px-6 type-body font-bold text-primary-foreground hard-shadow-sm outline-none transition-[transform,translate,scale,box-shadow] duration-[var(--ds-press)] ease-[var(--ds-ease)] focus-visible:ring-[3px] focus-visible:ring-ring/60 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none md:w-fit md:min-w-60";
    return (
      <PageMotion>
      <div data-ds="page" className={cn(!HAS_VIEW_TRANSITION && "ds-page", "mx-auto flex w-full max-w-[44rem] min-w-0 flex-col gap-6 px-1 sm:px-0")}>
        <header className="flex min-w-0 flex-col gap-2">
          <BackLink href={`/study/${moduleId}`}>{moduleTitle}</BackLink>
          <p className="type-small text-muted-foreground type-num">Checkpoint {n}</p>
          {stage === "intro" || stage === "end" ? (
            <>
              <h1 className="type-h1">What stuck?</h1>
              <p className="type-body text-muted-foreground [overflow-wrap:anywhere]">Covers {covers.join(", ")}.</p>
            </>
          ) : (
            <h1 className="sr-only">Checkpoint {n}: what stuck?</h1>
          )}
        </header>

        {stage === "intro" ? (
          <section className="flex flex-col gap-3">
            <p className="type-h3">
              {mcq.length ? "Case questions" : ""}
              {mcq.length && recall.length ? ", then " : ""}
              {recall.length ? (mcq.length ? "say it aloud" : "Say it aloud") : ""}
            </p>
            <p className="type-body text-muted-foreground">From memory, no notes.</p>
            {prev ? (
              <p className="type-small font-semibold type-num">
                Your best so far: {prev.best} of {prev.total}
              </p>
            ) : null}
            <button type="button" onClick={() => (mcq.length ? startMcq() : startCards())} className={lime + " mt-2"}>
              Start <ArrowRight className="size-5" aria-hidden />
            </button>
          </section>
        ) : null}

        {stage === "mcq" ? (
          <TestRunner items={ordered} moduleId={cpKey} grade={mark} historyTool="study-check" label={`Checkpoint ${n}`} intro={[]} autoStart retry={round} scoreOf={scoreOf} onDone={mcqDone} />
        ) : null}
        {stage === "mcq" && score ? (
          <button type="button" onClick={startCards} className={lime}>
            {recall.length ? "Now say it out loud" : "Finish"} <ArrowRight className="size-5" aria-hidden />
          </button>
        ) : null}

        {stage === "cards" && allKnown ? <p className="type-small font-semibold">Every case question here is right. Say these out loud.</p> : null}
        {stage === "cards" ? <CardDeck items={recall} kind="recall" title="Say it out loud" autoStart start={deck} onMove={keepCards} onDone={deckDone} /> : null}

        {stage === "end" ? (
          <section className="ds-success -mx-5 bg-foreground px-5 py-6 text-background sm:mx-0 sm:rounded-[var(--ds-radius)] sm:px-6" role="status">
            <p className="flex items-center gap-2 type-small font-semibold text-primary">
              <SuccessMark size={28} className="border-primary" />
              Checkpoint {n} done
            </p>
            <DrawnRule delayMs={200} className="mt-3" />
            {score ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4">
                <div className="text-foreground">
                  <ScoreDial right={score.right} total={score.total} />
                </div>
                <EndReaction round="recall" about={aboutOf(moduleTitle, covers, ordered, recall)} right={score.right} total={score.total} tone="dark" className="min-w-0 flex-1 basis-56" />
                <p className="sr-only">
                  {score.right} / {score.total}
                </p>
              </div>
            ) : null}
            <p className="mt-3 type-body opacity-90">{score && score.right / Math.max(1, score.total) < 0.7 ? "Look at those sections again later today." : "Good. On to new material."}</p>
            <Link href={then} className="mt-5 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-2 rounded-[var(--ds-radius)] border-2 border-primary bg-primary px-6 type-body font-bold text-primary-foreground md:w-fit md:min-w-60">
              Continue <ArrowRight className="size-5" aria-hidden />
            </Link>
          </section>
        ) : null}
      </div>
      </PageMotion>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href={`/study/${moduleId}`} className={backLinkClass}>
        <ArrowLeft className="size-4" aria-hidden /> Back to the module
      </Link>
      <header>
        <p className="text-sm font-semibold text-link">
          {moduleTitle} · Checkpoint {n}
        </p>
        <h1 className="mt-1 text-h1">What stuck?</h1>
        <p className="mt-2 text-muted-foreground">Covers {covers.join(", ")}.</p>
      </header>

      {stage === "intro" ? (
        <section className="rounded-3xl border-2 border-foreground bg-card p-5 sm:p-6">
          <p className="flex items-center gap-2 text-2xl font-bold">
            <ListChecks className="size-6 shrink-0" aria-hidden />
            <span className="min-w-0">
              {mcq.length ? "Case questions" : ""}
              {mcq.length && recall.length ? ", then " : ""}
              {recall.length ? (mcq.length ? "say it aloud" : "Say it aloud") : ""}
            </span>
          </p>
          <p className="mt-2 text-[0.95rem] text-muted-foreground">From memory, no notes.</p>
          {prev ? <p className="mt-3 text-sm font-semibold">Your best so far: {prev.best} of {prev.total}</p> : null}
          <button
            type="button"
            onClick={() => (mcq.length ? startMcq() : startCards())}
            className="btn-sweep mt-5 inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-foreground bg-primary px-6 font-bold text-primary-foreground hard-shadow-sm"
          >
            Start <ArrowRight className="size-5" aria-hidden />
          </button>
        </section>
      ) : null}

      {stage === "mcq" ? (
        <TestRunner
          items={ordered}
          moduleId={cpKey}
          grade={mark}
          historyTool="study-check"
          label={`Checkpoint ${n}`}
          intro={[]}
          autoStart
          retry={round}
          scoreOf={scoreOf}
          onDone={mcqDone}
        />
      ) : null}
      {stage === "mcq" && score ? (
        <button type="button" onClick={startCards} className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border-2 border-foreground bg-primary font-bold text-primary-foreground">
          {recall.length ? "Now say it out loud" : "Finish"} <ArrowRight className="size-5" aria-hidden />
        </button>
      ) : null}

      {stage === "cards" && allKnown ? <p className="text-sm font-semibold">Every case question here is right. Say these out loud.</p> : null}
      {stage === "cards" ? <CardDeck items={recall} kind="recall" title="Say it out loud" autoStart start={deck} onMove={keepCards} onDone={deckDone} /> : null}

      {stage === "end" ? (
        <section className="rounded-3xl border-2 border-foreground bg-foreground p-5 text-background" role="status">
          <p className="text-sm font-semibold text-primary">Checkpoint {n} done</p>
          {score ? (
            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-4">
              <div className="text-foreground">
                <ScoreDial right={score.right} total={score.total} />
              </div>
              <EndReaction round="recall" about={aboutOf(moduleTitle, covers, ordered, recall)} right={score.right} total={score.total} tone="dark" className="min-w-0 flex-1 basis-56" />
              <p className="sr-only">
                {score.right} / {score.total}
              </p>
            </div>
          ) : null}
          <p className="mt-1 text-sm opacity-90">
            {score && score.right / Math.max(1, score.total) < 0.7 ? "Look at those sections again later today." : "Good. On to new material."}
          </p>
          <Link href={then} className="mt-4 inline-flex h-12 items-center gap-2 rounded-2xl border-2 border-primary bg-primary px-5 font-bold text-primary-foreground">
            Continue <ArrowRight className="size-5" aria-hidden />
          </Link>
        </section>
      ) : null}
    </div>
  );
}
