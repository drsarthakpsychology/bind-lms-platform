"use client";

import * as React from "react";
import { startHowTo } from "@/components/help/how-to";

import { emptyState, istToday, type LearnState, type Payout } from "@/lib/learn/engine";
import type { AnswerScenario, BeatReveal, BeatView, ChoiceFeedback, DealScenarios, FactKind, Grade, Learn, Outcome, ResumeScenarios, ScenarioDeal, ScenarioView } from "@/lib/learn/scenario-view";
import { getLearnState, initLearnStore, useLearnState } from "@/lib/learn/store";
import { creditServerPlay } from "@/lib/learn/credit-play";
import { haptic } from "@/lib/haptics";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import type { CaseContext } from "@/lib/cases/server";
import { clearCaseProgress, saveCaseProgress, useCaseProgress } from "@/lib/cases/progress-client";
import { RecycleNote } from "@/components/cases/case-mark";
import { cn } from "@/lib/utils";
import { Chai } from "./chai";
import { Summary } from "./player";
import s from "./learn.module.css";
import { useReaction } from "@/components/reactions/use-reaction";
import { HalftoneCorner } from "@/components/reactions/graphics";
import { moodForScore } from "@/lib/reactions/stickers";
import { Kbd, useHotkeys } from "@/lib/games-sims/ui/kit";
import { FOCUS_BLOCK } from "@/components/play/feedback";
import { PendingRing } from "@/components/ds/save";

/** The finish sticker: happy for a good round, sad for a poor one. */
function roundMood(answers: { correct: boolean }[]) {
  return moodForScore(answers.filter((a) => a.correct).length, answers.length);
}

const EMPTY = emptyState();
const FAIL = "That didn't load. Try again.";
const NO_RESUME = "That round can't be carried on. Start new patients.";

type Badge = { label: string; cls: string; mood: "cheer" | "think" | "sad" };
const BADGE: Record<Outcome, Badge> = {
  best: { label: "Best response", cls: "bg-primary text-primary-foreground", mood: "cheer" },
  ok: { label: "Okay, but…", cls: "bg-brand text-brand-foreground", mood: "think" },
  harm: { label: "Risky choice", cls: "bg-foreground text-background", mood: "sad" },
};
/** Deep cases name four grades. A weak choice scores as wrong, like a harmful one, but is not called dangerous. */
const GRADE_BADGE: Record<Grade, Badge> = {
  best: BADGE.best,
  acceptable: { label: "Acceptable, not best", cls: BADGE.ok.cls, mood: "think" },
  poor: { label: "Weak choice", cls: BADGE.harm.cls, mood: "think" },
  harmful: { label: "Harmful choice", cls: BADGE.harm.cls, mood: "sad" },
};
function badge(c: ChoiceFeedback): Badge {
  return c.grade ? GRADE_BADGE[c.grade] : BADGE[c.outcome];
}
const FACT_LABEL: Record<FactKind, string> = {
  setting: "Where you are",
  present: "Who is here",
  history: "The story so far",
  collateral: "What the family says",
  observed: "What you notice",
  culture: "Culture and beliefs",
};

/* ======================================================= What would you do? */
/** A round left half way: the patients, the step reached, and the signed round (saved progress, src/lib/cases). */
type SavedRound = { deck: string[]; si: number; bi: number; answers: { id: string; correct: boolean }[]; recycled?: boolean; token?: string; xp?: number };

/** The round's total as a payout for the summary (XP was paid on the server, case by case). */
function payoutOf(xp: number, right: number, state: LearnState): Payout {
  return { xp, lines: xp > 0 ? [{ label: `${right} correct`, xp }] : [], stars: 0, chest: null, newBadges: [], levelUp: null, streak: { count: state.streak.count, extended: state.streak.lastDay === istToday(), usedFreeze: 0 }, goalHit: state.daily.goalHit };
}

/**
 * "What would you do?". Cases are dealt and graded on the server
 * (practice/scenarios/actions.ts): the browser holds the round's cases
 * without grades and learns a step's grades only after choosing.
 */
export function ScenarioGame({
  serverState,
  save,
  noteId,
  ctx,
  deal,
  resume: resumeRound,
  answer,
}: {
  serverState: LearnState | null;
  save: (s: LearnState) => Promise<unknown>;
  noteId?: string;
  ctx?: CaseContext;
  deal: DealScenarios;
  resume: ResumeScenarios;
  answer: AnswerScenario;
}) {
  initLearnStore(serverState, save);
  const state = useLearnState(serverState ?? EMPTY);
  const [deck, setDeck] = React.useState<ScenarioView[] | null>(null);
  const [token, setToken] = React.useState<string | null>(null);
  const [si, setSi] = React.useState(0);
  const [bi, setBi] = React.useState(0);
  /** The choice tapped (its place in the order shown), then the server's answer. */
  const [picked, setPicked] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<BeatReveal | null>(null);
  /** Hints open on this step: the first is free, the second and third make a best answer count as a near miss. */
  const [hints, setHints] = React.useState(0);
  const [answers, setAnswers] = React.useState<{ id: string; correct: boolean }[]>([]);
  const [xp, setXp] = React.useState(0);
  const [result, setResult] = React.useState<Payout | null>(null);
  const [recycled, setRecycled] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  /** The server says this round can no longer be answered: offer a new one here. */
  const [ended, setEnded] = React.useState(false);
  const reaction = useReaction();
  useHistoryPrefetch("wwyd");
  const progress = useCaseProgress("wwyd", ctx?.progress);
  const slot = noteId ? `note:${noteId}` : "round";
  const saved = progress.get<SavedRound>(slot);
  const resumable = saved && Array.isArray(saved.deck) && saved.deck.length > 0 && typeof saved.si === "number" && typeof saved.bi === "number" ? saved : null;

  // Keep the round's place saved while it is open (the step is saved before its answer is shown).
  React.useEffect(() => {
    if (!deck || !token || result || ended) return;
    saveCaseProgress("wwyd", slot, { deck: deck.map((x) => x.id), si, bi, answers, recycled, token, xp } satisfies SavedRound);
  }, [deck, token, result, ended, slot, si, bi, answers, recycled, xp]);

  async function load(
    get: () => Promise<ScenarioDeal>,
    place: (r: Extract<ScenarioDeal, { ok: true }>) => { bi: number; answers: { id: string; correct: boolean }[]; xp: number },
    refused?: () => void,
  ) {
    if (busy) return;
    setBusy(true);
    setError(null);
    let r: ScenarioDeal;
    try {
      r = await get();
    } catch {
      r = { ok: false, error: FAIL };
    }
    setBusy(false);
    if (!r.ok) {
      if (refused) return refused();
      return setError(r.error);
    }
    const at = place(r);
    reaction.reset();
    setDeck(r.deck);
    setToken(r.token);
    setRecycled(r.recycled);
    setSi(r.at);
    setBi(at.bi);
    setPicked(null);
    setReveal(null);
    setHints(0);
    setAnswers(at.answers);
    setXp(at.xp);
    setEnded(false);
    setResult(null);
  }

  function start() {
    startHowTo("what-would-you-do");
    // Fresh cases (src/lib/cases/fresh.ts) are picked on the server from its rows and this browser's.
    void load(() => deal({ noteId, seen: [...historyFor("wwyd").values()].slice(0, 1000) }), () => ({ bi: 0, answers: [], xp: 0 }));
  }

  function resume(sv: SavedRound) {
    startHowTo("what-would-you-do");
    void load(
      () => resumeRound({ token: sv.token, ids: sv.deck, at: sv.si }),
      (r) => ({ bi: sv.bi < (r.deck[r.at]?.beats.length ?? 0) ? sv.bi : 0, answers: Array.isArray(sv.answers) ? sv.answers : [], xp: typeof sv.xp === "number" && sv.xp > 0 ? Math.round(sv.xp) : 0 }),
      // Refused (a case gone, or the round too old): forget it, so "Carry on" goes away.
      () => {
        clearCaseProgress("wwyd", slot);
        setError(NO_RESUME);
      },
    );
  }

  const errorLine = error ? (
    <div className="space-y-3">
      <p role="alert" className="rounded-xl border-2 border-foreground bg-card px-3 py-2 text-sm font-semibold">
        {error}
      </p>
      {ended && deck ? (
        <button type="button" disabled={busy} onClick={start} className="btn-sweep h-12 w-full rounded-2xl border-2 border-foreground bg-primary font-bold text-primary-foreground hard-shadow-md">
          New patients
        </button>
      ) : null}
    </div>
  ) : null;

  if (result) return <Summary result={result} state={state} confetti={[]} title="What would you do?" mood={roundMood(answers)} onAgain={start} />;
  if (!deck || !token) {
    return (
      <div className="mx-auto max-w-xl space-y-6 py-8 text-center">
        <Chai mood="think" size={130} />
        <h1 className="text-h1">What would you do?</h1>
        {errorLine}
        {resumable ? (
          <button type="button" disabled={busy} onClick={() => resume(resumable)} className="btn-sweep h-14 w-full rounded-2xl border-2 border-foreground bg-foreground text-lg font-bold text-background hard-shadow-md">
            Carry on
          </button>
        ) : null}
        <button type="button" disabled={busy} aria-busy={busy} onClick={start} className="btn-sweep relative h-14 w-full rounded-2xl border-2 border-foreground bg-primary text-lg font-bold text-primary-foreground hard-shadow-md">
          {resumable ? "New patients" : "Start"}
          {busy ? <PendingRing delayMs={0} className="absolute top-1/2 right-4 -translate-y-1/2" /> : null}
        </button>
      </div>
    );
  }

  const sc = deck[si]!;
  const beat = sc.beats[bi]!;
  const shown = reveal ? reveal.choices[reveal.pick] : undefined;

  async function choose(k: number) {
    if (picked !== null || busy || !token) return;
    setPicked(k);
    setBusy(true);
    setError(null);
    let r: Awaited<ReturnType<AnswerScenario>>;
    try {
      r = await answer({ token, si, bi, pick: k, hints });
    } catch {
      r = { ok: false, error: "That didn't save. Tap your answer again." };
    }
    setBusy(false);
    if (!r.ok) {
      setPicked(null);
      if (r.ended) {
        // Nothing more can be answered in this round: forget it and offer a new one here.
        setEnded(true);
        clearCaseProgress("wwyd", slot);
      }
      return setError(r.error);
    }
    const rv = r.reveal;
    setToken(r.token);
    setPicked(rv.pick);
    setReveal(rv);
    const c = rv.choices[rv.pick];
    haptic(c?.outcome === "best" ? "success" : "warning");
    const id = `${sc.id}-${bi}`;
    // Two or more hints: a best answer is a near miss, not full marks. A fast double tap must not count twice.
    setAnswers((a) => (a.some((x) => x.id === id) ? a : [...a, { id, correct: rv.mark === 2 }]));
    reaction.onAnswer(rv.mark === 2, { partial: rv.mark === 1 });
    if (rv.done) {
      // The server wrote the answer history and paid the XP; this keeps the browser copy and today's goal in step.
      noteAnswer("wwyd", sc.id, rv.done.correct, { server: false });
      if (rv.done.xp > 0) creditServerPlay(rv.done.xp);
      setXp((x) => x + rv.done!.xp);
    }
  }
  function next() {
    setPicked(null);
    setReveal(null);
    setHints(0);
    if (bi + 1 < sc.beats.length) return setBi(bi + 1);
    if (si + 1 < deck!.length) {
      setSi(si + 1);
      setBi(0);
      return;
    }
    setResult(payoutOf(xp, answers.filter((a) => a.correct).length, getLearnState() ?? state));
    clearCaseProgress("wwyd", slot);
  }

  return (
    <div className="mx-auto flex min-h-[calc(100dvh-var(--top-h)-4.5rem)] max-w-2xl flex-col gap-4">
      {recycled && si === 0 && bi === 0 && picked === null ? <RecycleNote /> : null}
      <div className="flex items-center gap-3">
        <p className="flex-1 font-bold">
          {sc.topic} · <span className="text-muted-foreground">{sc.who}</span>
        </p>
        <span className="rounded-md border-2 border-foreground bg-card px-2 py-0.5 text-xs font-bold">
          Patient <span className="font-pix">{si + 1}</span>
        </span>
      </div>
      {bi === 0 && sc.facts?.length ? <CaseFile facts={sc.facts} /> : bi === 0 && sc.opening ? <OpeningCard o={sc.opening} /> : null}
      <Options key={`${sc.id}-${bi}`} beat={beat} picked={picked} reveal={reveal} onChoose={(k) => void choose(k)} hideContext={bi === 0 && !!sc.opening?.lines.includes(beat.context ?? "")} />
      {errorLine}
      {beat.hints && picked === null ? <StepHints hints={beat.hints} used={hints} onMore={() => setHints((h) => Math.min(3, h + 1))} /> : null}
      {beat.hints && reveal && hints > 0 ? <StepHints hints={beat.hints} used={hints} locked /> : null}
      {reveal && shown ? (
        <div className={cn("rounded-3xl border-2 border-foreground p-4 hard-shadow-md", badge(shown).cls, s.rise)}>
          <div className="flex items-start gap-3">
            <Chai mood={badge(shown).mood} size={60} className="shrink-0" />
            {/* Read out when it lands: focus goes to the Next button below it. */}
            <div role="status">
              <p className="text-lg font-bold">{badge(shown).label}</p>
              <p className="text-sm font-semibold">What happens: {shown.result ?? shown.consequence}</p>
              {shown.why && shown.result ? <p className="mt-1 text-sm">Why: {shown.why}</p> : null}
              {shown.outcome !== "best" ? <p className="mt-2 text-sm">Best: {reveal.choices.find((c) => c.outcome === "best")?.text}</p> : null}
              {shown.outcome === "best" && reveal.mark === 1 ? <p className="mt-2 text-sm">Counted as a near miss, because you opened {hints} hints.</p> : null}
            </div>
          </div>
          <EveryChoice choices={reveal.choices} picked={reveal.pick} />
          {reveal.learn ? <TakeAway learn={reveal.learn} /> : null}
          <button type="button" autoFocus onClick={next} className="mt-3 h-12 w-full rounded-2xl border-2 border-foreground bg-background font-bold text-foreground">
            {bi + 1 < sc.beats.length ? "What happens next →" : si + 1 < deck.length ? "Next patient" : "Finish"}
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** The free starting picture: where you are and your role, then the story so far. */
function OpeningCard({ o }: { o: NonNullable<ScenarioView["opening"]> }) {
  return (
    <section aria-label="The case" className={cn("space-y-1 rounded-2xl border-2 border-foreground bg-card p-4 text-sm leading-snug", s.rise)}>
      <p className="font-bold">{o.setting}</p>
      {o.lines.map((l, i) => (
        <p key={i}>{l}</p>
      ))}
    </section>
  );
}

/** A deep case's file: short labelled parts to scan before the first decision. */
function CaseFile({ facts }: { facts: NonNullable<ScenarioView["facts"]> }) {
  return (
    <section aria-label="The case" className={cn("rounded-2xl border-2 border-foreground bg-card p-4 text-sm leading-snug", s.rise)}>
      <dl className="space-y-3">
        {facts.map((f) => (
          <div key={f.kind}>
            <dt className="text-eyebrow text-link">{FACT_LABEL[f.kind]}</dt>
            <dd className={cn("mt-0.5", f.kind === "setting" && "font-bold")}>{f.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** Up to three hints, opened one at a time. The cost of the next one is on the button. */
function StepHints({ hints, used, onMore, locked }: { hints: readonly string[]; used: number; onMore?: () => void; locked?: boolean }) {
  const cost = used === 0 ? "free" : "a best answer then counts as a near miss";
  return (
    <div className="space-y-2">
      {hints.slice(0, used).map((h, i) => (
        <p key={i} role="status" className="rounded-xl border-2 border-foreground bg-status-info-bg px-3 py-2 text-sm text-status-info-fg">
          <span className="font-bold">Hint {i + 1}. </span>
          {h}
        </p>
      ))}
      {!locked && used < hints.length ? (
        <button type="button" onClick={onMore} className="flex min-h-11 w-full items-center justify-between gap-3 rounded-2xl border-2 border-dashed border-foreground px-4 py-2 text-left text-sm font-semibold">
          <span>
            Hint {used + 1} of {hints.length}
          </span>
          <span className="font-normal text-muted-foreground">{cost}</span>
        </button>
      ) : null}
    </div>
  );
}

/** After an answer: every other choice with what happens and why. */
function EveryChoice({ choices, picked }: { choices: ChoiceFeedback[]; picked: number }) {
  const rest = choices.filter((_, k) => k !== picked);
  return (
    <ul className="mt-3 space-y-2 rounded-2xl bg-background p-3 text-sm text-foreground" aria-label="Every choice">
      {rest.map((c) => (
        <li key={c.text}>
          <span className="font-bold">{badge(c).label} </span>
          {c.text}. <span className="text-muted-foreground">{c.consequence}</span>
        </li>
      ))}
    </ul>
  );
}

function TakeAway({ learn }: { learn: Learn }) {
  return (
    <div className="mt-3 space-y-1 rounded-2xl bg-background p-3 text-sm text-foreground">
      <p className="font-bold">{learn.concept}</p>
      <p>{learn.point}</p>
      {learn.errors.length ? (
        <>
          <p className="pt-1 font-bold">Common errors</p>
          <ul className="list-disc pl-5">
            {learn.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </>
      ) : null}
      {learn.debrief ? (
        <>
          <p className="pt-1 font-bold">Debrief</p>
          <p>{learn.debrief}</p>
        </>
      ) : null}
    </div>
  );
}

/** The choices in the order the server dealt them. */
function Options({ beat, picked, reveal, onChoose, hideContext }: { beat: BeatView; picked: number | null; reveal: BeatReveal | null; onChoose: (k: number) => void; hideContext?: boolean }) {
  // Keys 1 to 4 pick a response (desktop).
  useHotkeys(Object.fromEntries(beat.choices.slice(0, 9).map((_, k) => [String(k + 1), () => onChoose(k)])), picked === null);
  // Each new moment starts at what the patient says (this block is keyed per moment, so it runs once).
  const saysRef = React.useRef<HTMLParagraphElement | null>(null);
  React.useEffect(() => {
    if (document.activeElement === document.body) saysRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className={cn("space-y-3", s.rise)}>
      {beat.context && !hideContext ? <p className="rounded-xl border-2 border-dashed border-foreground/40 px-3 py-2 text-sm">{beat.context}</p> : null}
      <p ref={saysRef} tabIndex={-1} className={cn("relative isolate overflow-hidden rounded-3xl border-2 border-foreground bg-card p-4 text-lg font-bold leading-snug hard-shadow-sm", FOCUS_BLOCK)}>
        <HalftoneCorner />
        {beat.says}
      </p>
      <p id="wwyd-q" className="text-eyebrow text-link">Your response</p>
      {beat.choices.map((c, k) => {
        const fb = reveal?.choices[k];
        return (
          <button
            key={c.text}
            type="button"
            disabled={picked !== null}
            aria-busy={picked === k && !reveal}
            onClick={() => onChoose(k)}
            className={cn(
              "flex min-h-12 w-full items-start gap-2 rounded-2xl border-2 border-foreground px-4 py-3 text-left font-semibold hard-shadow-sm transition-transform active:translate-y-0.5",
              reveal && fb ? (k === reveal.pick ? badge(fb).cls : fb.outcome === "best" ? "bg-primary/40" : "bg-card text-muted-foreground") : picked === k ? "bg-card opacity-80" : "bg-card",
            )}
          >
            <span className="min-w-0 flex-1">{c.text}</span>
            {/* Words, not only a fill, say which was yours and which was best. */}
            {reveal && fb && k === reveal.pick ? <span className="shrink-0 rounded-full border-2 border-current px-2 text-xs font-bold">Your pick</span> : null}
            {reveal && fb && k !== reveal.pick && fb.outcome === "best" ? <span className="shrink-0 rounded-full border-2 border-current px-2 text-xs font-bold">Best</span> : null}
            {picked === null ? (
              <span aria-hidden>
                <Kbd>{k + 1}</Kbd>
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

// "Say it clinically" lives in ./terms-game.tsx: its bank stays on the server.
