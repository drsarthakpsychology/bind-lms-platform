"use client";

import { AskHere } from "@/components/doubts/ask-here";
import * as React from "react";
import { ArrowRight } from "lucide-react";

import type { LearnState } from "@/lib/learn/engine";
import type { AnswerScenario, BeatReveal, BeatView, ChoiceFeedback, DealScenarios, FactKind, Grade, Learn, Outcome, ResumeScenarios, ScenarioDeal, ScenarioView } from "@/lib/learn/scenario-view";
import { DECISION_TOPICS, LAW_TOPICS, type DecisionTopic } from "@/lib/learn/decision-topics";
import { initLearnStore } from "@/lib/learn/store";
import { creditServerPlay } from "@/lib/learn/credit-play";
import { haptic } from "@/lib/haptics";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import type { CaseContext } from "@/lib/cases/server";
import { clearCaseProgress, saveCaseProgress, useCaseProgress } from "@/lib/cases/progress-client";
import { RecycleNote } from "@/components/cases/case-mark";
import { ProgressLine, primaryButton, textButton, Fold } from "@/components/ds/parts";
import { PendingRing } from "@/components/ds/save";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { ChangeTopic, type TopicGroup } from "@/components/play/change-topic";
import { FOCUS_BLOCK } from "@/components/play/feedback";
import { RoundEnd } from "@/components/play/round-end";
import { useReaction } from "@/components/reactions/use-reaction";
import { Kbd, useHotkeys } from "@/lib/games-sims/ui/kit";
import { cn } from "@/lib/utils";

const FAIL = "That did not load. Try again.";

type Badge = { label: string };
const BADGE: Record<Outcome, Badge> = {
  best: { label: "Best choice" },
  ok: { label: "Okay, but it misses something" },
  harm: { label: "Risky choice" },
};
/** Deep cases name four grades. A weak choice scores as wrong, like a harmful one, but is not called dangerous. */
const GRADE_BADGE: Record<Grade, Badge> = {
  best: BADGE.best,
  acceptable: { label: "Acceptable, not best" },
  poor: { label: "Weak choice" },
  harmful: { label: "Harmful choice" },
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

/* ======================================================= Patient decisions */
/** A round left half way: the patients, the step reached, and the signed round (saved progress, src/lib/cases). */
export type SavedRound = { deck: string[]; si: number; bi: number; answers: { id: string; correct: boolean }[]; recycled?: boolean; token?: string; xp?: number; topic?: DecisionTopic };
const usable = (x: SavedRound | null | undefined): x is SavedRound => !!x && Array.isArray(x.deck) && x.deck.length > 0 && typeof x.si === "number" && typeof x.bi === "number";
/** Only a round with something done in it is worth going back to. */
const begun = (x: SavedRound) => x.si > 0 || x.bi > 0 || (Array.isArray(x.answers) && x.answers.length > 0);

/**
 * Patient decisions. Opens on a patient: the one left half way, or a new one
 * (`first`, dealt with the page). Cases are dealt and marked on the server
 * (practice/scenarios/actions.ts): the browser holds the round's cases
 * without grades and learns a step's grades only after choosing.
 */
export function ScenarioGame({
  serverState,
  save,
  noteId,
  topic: firstTopic = "all",
  law = false,
  fresh = false,
  first,
  ctx,
  others = [],
  deal,
  resume: resumeRound,
  answer,
}: {
  serverState: LearnState | null;
  save: (s: LearnState) => Promise<unknown>;
  noteId?: string;
  topic?: DecisionTopic;
  /** Law and refer cases are open to this student. */
  law?: boolean;
  /** One patient was asked for: start there, not at the one left half way. */
  fresh?: boolean;
  /** The round dealt with the page. */
  first?: ScenarioDeal;
  ctx?: CaseContext;
  /** Longer cases and team cases, in the Change topic sheet. */
  others?: TopicGroup[];
  deal: DealScenarios;
  resume: ResumeScenarios;
  answer: AnswerScenario;
}) {
  initLearnStore(serverState, save);
  const [topic, setTopic] = React.useState<DecisionTopic>(firstTopic);
  const [deck, setDeck] = React.useState<ScenarioView[] | null>(first?.ok ? first.deck : null);
  const [token, setToken] = React.useState<string | null>(first?.ok ? first.token : null);
  const [si, setSi] = React.useState(0);
  const [bi, setBi] = React.useState(0);
  /** The choice tapped (its place in the order shown), then the server's answer. */
  const [picked, setPicked] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<BeatReveal | null>(null);
  /** Hints open on this step: the first is free, the second and third make a best answer count as a near miss. */
  const [hints, setHints] = React.useState(0);
  const [answers, setAnswers] = React.useState<{ id: string; correct: boolean }[]>([]);
  const [xp, setXp] = React.useState(0);
  const [over, setOver] = React.useState(false);
  const [recycled, setRecycled] = React.useState(first?.ok ? first.recycled : false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(first && !first.ok ? first.error : null);
  /** The server says this round can no longer be answered: offer a new one here. */
  const [ended, setEnded] = React.useState(false);
  const reaction = useReaction();
  const inflight = React.useRef(false);
  useHistoryPrefetch("wwyd");
  const progress = useCaseProgress("wwyd", ctx?.progress);
  const slot = noteId ? `note:${noteId}` : "round";
  const saved = progress.get<SavedRound>(slot);

  // Keep the round's place saved while it is open (the step is saved before its answer is shown).
  const started = answers.length > 0 || si > 0 || bi > 0;
  React.useEffect(() => {
    if (!deck || !token || over || ended || !started) return;
    saveCaseProgress("wwyd", slot, { deck: deck.map((x) => x.id), si, bi, answers, recycled, token, xp, topic } satisfies SavedRound);
  }, [deck, token, over, ended, started, slot, si, bi, answers, recycled, xp, topic]);

  async function load(get: () => Promise<ScenarioDeal>, place: (r: Extract<ScenarioDeal, { ok: true }>) => { bi: number; answers: { id: string; correct: boolean }[]; xp: number }, refused?: () => void) {
    if (inflight.current) return;
    inflight.current = true;
    setBusy(true);
    setError(null);
    const r = await get().catch((): ScenarioDeal => ({ ok: false, error: FAIL }));
    inflight.current = false;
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
    setOver(false);
  }

  function start(t: DecisionTopic = topic) {
    setTopic(t);
    // Fresh cases (src/lib/cases/fresh.ts) are picked on the server from its rows and this browser's.
    return load(() => deal({ noteId, topic: t, seen: [...historyFor("wwyd").values()].slice(0, 1000) }), () => ({ bi: 0, answers: [], xp: 0 }));
  }

  function resume(sv: SavedRound) {
    return load(
      () => resumeRound({ token: sv.token, ids: sv.deck, at: sv.si }),
      (r) => ({ bi: sv.bi < (r.deck[r.at]?.beats.length ?? 0) ? sv.bi : 0, answers: Array.isArray(sv.answers) ? sv.answers : [], xp: typeof sv.xp === "number" && sv.xp > 0 ? Math.round(sv.xp) : 0 }),
      // Refused (a case gone, or the round too old): forget it. The new patient dealt with the page is already there.
      () => {
        clearCaseProgress("wwyd", slot);
        if (!deck) void start();
      },
    );
  }

  // Once, when the page opens: back to the patient left half way, unless a topic was asked for.
  const opened = React.useRef(false);
  const open = React.useEffectEvent(() => {
    if (opened.current) return;
    opened.current = true;
    if (!fresh && firstTopic === "all" && usable(saved) && begun(saved)) void resume(saved);
    else if (!first) void start();
  });
  // eslint-disable-next-line react-hooks/set-state-in-effect -- runs once: the saved round is only known in the browser
  React.useEffect(() => open(), []);

  const names = DECISION_TOPICS.filter((t) => law || !LAW_TOPICS.has(t.id));
  const groups: TopicGroup[] = [{ choices: names.map((t) => ({ id: t.id, label: t.label, line: t.line, on: t.id === topic })) }, ...others];
  const change = noteId ? null : <ChangeTopic now={names.find((t) => t.id === topic)?.label} groups={groups} onPick={(id) => void start(id as DecisionTopic)} />;
  const errorLine = error ? (
    <p role="alert" className="rounded-[var(--ds-radius)] bg-status-alert-bg px-4 py-3 type-small font-semibold text-status-alert-fg">
      {error}
    </p>
  ) : null;

  if (over) return <RoundEnd right={answers.filter((a) => a.correct).length} total={answers.length} againLabel="New patients" onAgain={() => void start()} busy={busy} error={errorLine} change={change} />;
  if (!deck || !token || ended) {
    return (
      <div className="flex flex-col gap-5">
        {errorLine}
        {busy || !error ? (
          <p role="status" className="flex items-center gap-2 type-body text-muted-foreground">
            <PendingRing delayMs={0} /> Finding a patient
          </p>
        ) : (
          <button type="button" onClick={() => void start()} className={cn(primaryButton, "w-full sm:w-fit")}>
            New patients
          </button>
        )}
      </div>
    );
  }

  const sc = deck[si]!;
  const beat = sc.beats[bi]!;
  const shown = reveal ? reveal.choices[reveal.pick] : undefined;

  async function choose(k: number) {
    if (picked !== null || inflight.current || !token) return;
    inflight.current = true;
    setPicked(k);
    setError(null);
    haptic("tap");
    const r = await answer({ token, si, bi, pick: k, hints }).catch((): Awaited<ReturnType<AnswerScenario>> => ({ ok: false, error: "That did not save. Tap your answer again." }));
    inflight.current = false;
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
    haptic(rv.mark === 0 ? "warning" : "success");
    const id = `${sc.id}-${bi}`;
    // Two or more hints: a best answer is a near miss, not full marks. A fast double tap must not count twice.
    setAnswers((a) => (a.some((x) => x.id === id) ? a : [...a, { id, correct: rv.mark === 2 }]));
    reaction.onAnswer(rv.mark === 2, { partial: rv.mark === 1 });
    if (rv.done) {
      // The server wrote the answer history and paid the points; this keeps the browser copy and today's goal in step.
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
    setOver(true);
    clearCaseProgress("wwyd", slot);
  }
  const steps = deck.reduce((n, x) => n + x.beats.length, 0);
  const done = deck.slice(0, si).reduce((n, x) => n + x.beats.length, 0) + bi + (reveal ? 1 : 0);

  return (
    <div className={cn("flex flex-col gap-5", busy && "opacity-60 transition-opacity duration-[var(--ds-state)]")}>
      {recycled && si === 0 && bi === 0 && picked === null ? <RecycleNote /> : null}
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 type-small text-muted-foreground [overflow-wrap:anywhere]">
            <span className="font-semibold text-foreground">{sc.who}</span> · {sc.topic}
          </p>
          <ProgressLine pct={(done / steps) * 100} label={`Patient ${si + 1} of ${deck.length}`} size="sm" />
        </div>
        {change}
      </div>
      {bi === 0 && sc.facts?.length ? <CaseFile facts={sc.facts} /> : bi === 0 && sc.opening ? <OpeningCard o={sc.opening} /> : null}
      <Options key={`${sc.id}-${bi}`} beat={beat} picked={picked} reveal={reveal} onChoose={(k) => void choose(k)} hideContext={bi === 0 && !!sc.opening?.lines.includes(beat.context ?? "")} />
      {errorLine}
      {beat.hints && picked === null ? <StepHints hints={beat.hints} used={hints} onMore={() => setHints((h) => Math.min(3, h + 1))} /> : null}
      {beat.hints && reveal && hints > 0 ? <StepHints hints={beat.hints} used={hints} locked /> : null}
      {reveal && shown ? (
        <div className="ds-reveal flex flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
          {/* Read out when it lands: focus goes to the Next button below it. */}
          <div role="status" className="flex flex-col gap-2 type-body [overflow-wrap:anywhere]">
            <p className="type-h3">{badge(shown).label}</p>
            <p>
              <span className="font-semibold">What happens: </span>
              {shown.result ?? shown.consequence}
            </p>
            {shown.why && shown.result ? (
              <p>
                <span className="font-semibold">Why: </span>
                {shown.why}
              </p>
            ) : null}
            {shown.outcome !== "best" ? (
              <p>
                <span className="font-semibold">Best: </span>
                {reveal.choices.find((c) => c.outcome === "best")?.text}
              </p>
            ) : null}
            {shown.outcome === "best" && reveal.mark === 1 ? <p className="type-small">Counted as a near miss, because you opened {hints} hints.</p> : null}
          </div>
          {reveal.learn ? <TakeAway learn={reveal.learn} /> : null}
          <EveryChoice choices={reveal.choices} picked={reveal.pick} />
          <AskHere key={`${sc.id}-${bi}`} place={{ at: "case", page: "Patient decisions", part: sc.who, q: { key: `wwyd:${sc.id}-${bi}`, text: [beat.context, beat.says].filter(Boolean).join(" "), right: reveal.choices.find((x) => x.outcome === "best")?.text, pick: shown.text } }} />
          <ThumbBar label="Next step">
            <button type="button" autoFocus onClick={next} className={cn(primaryButton, "w-full")}>
              {bi + 1 < sc.beats.length ? "What happens next" : si + 1 < deck.length ? "Next patient" : "See how you did"} <ArrowRight className="size-5" aria-hidden />
            </button>
          </ThumbBar>
        </div>
      ) : null}
    </div>
  );
}

/** The free starting picture: where you are and your role, then the story so far. */
function OpeningCard({ o }: { o: NonNullable<ScenarioView["opening"]> }) {
  return (
    <section aria-label="The case" className="ds-reveal space-y-1 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4 type-body">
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
    <section aria-label="The case" className="ds-reveal rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4 type-body">
      <dl className="space-y-3">
        {facts.map((f) => (
          <div key={f.kind}>
            <dt className="type-small font-semibold text-muted-foreground">{FACT_LABEL[f.kind]}</dt>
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
        <p key={i} role="status" className="rounded-[var(--ds-radius)] bg-status-info-bg px-4 py-3 type-small text-status-info-fg">
          <span className="font-bold">Hint {i + 1}. </span>
          {h}
        </p>
      ))}
      {!locked && used < hints.length ? (
        <button type="button" onClick={onMore} className={cn(textButton, "w-fit")}>
          {used === 0 ? "Show a hint" : "Another hint"}
          <span className="font-normal text-muted-foreground"> ({cost})</span>
        </button>
      ) : null}
    </div>
  );
}

/** After an answer: the other choices, with what each would have led to. Closed, because the answer above already says the main thing. */
function EveryChoice({ choices, picked }: { choices: ChoiceFeedback[]; picked: number }) {
  const rest = choices.filter((_, k) => k !== picked);
  return (
    <Fold title="What the other choices lead to">
      <ul className="flex flex-col gap-3 pb-3 type-small">
        {rest.map((c) => (
          <li key={c.text} className="[overflow-wrap:anywhere]">
            <span className="block font-semibold">
              {badge(c).label}: {c.text}
            </span>
            <span className="text-muted-foreground">{c.consequence}</span>
          </li>
        ))}
      </ul>
    </Fold>
  );
}

function TakeAway({ learn }: { learn: Learn }) {
  return (
    <div className="flex flex-col gap-1.5 type-body [overflow-wrap:anywhere]">
      <p className="font-semibold">{learn.concept}</p>
      <p className="max-w-[65ch]">{learn.point}</p>
      {learn.errors.length ? (
        <>
          <p className="pt-1 font-semibold">Common errors</p>
          <ul className="list-disc pl-5">
            {learn.errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        </>
      ) : null}
      {learn.debrief ? (
        <>
          <p className="pt-1 font-semibold">Debrief</p>
          <p className="max-w-[65ch]">{learn.debrief}</p>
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
  const saysRef = React.useRef<HTMLHeadingElement | null>(null);
  React.useEffect(() => {
    if (document.activeElement === document.body) saysRef.current?.focus({ preventScroll: true });
  }, []);
  return (
    <div className="ds-reveal flex flex-col gap-4">
      {beat.context && !hideContext ? <p className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3.5 type-body [overflow-wrap:anywhere]">{beat.context}</p> : null}
      <h2 ref={saysRef} tabIndex={-1} className={cn("max-w-[65ch] type-h3 [overflow-wrap:anywhere]", FOCUS_BLOCK)}>
        {beat.says}
      </h2>
      <div role="group" aria-label="Your response" className="grid gap-2.5">
        {beat.choices.map((c, k) => {
          const fb = reveal?.choices[k];
          const mine = reveal ? k === reveal.pick : k === picked;
          const best = fb?.outcome === "best";
          const state = !fb ? (mine ? "picked" : "open") : best ? "right" : mine ? (fb.outcome === "ok" ? "near" : "wrong") : "rest";
          return (
            <button
              key={c.text}
              type="button"
              disabled={picked !== null}
              aria-busy={mine && !reveal}
              // The best choice pops, a weak pick shakes a little (globals.css).
              data-answer={state === "right" ? "right" : state === "wrong" ? "wrong" : undefined}
              onClick={() => onChoose(k)}
              className={cn(
                "ds-press flex min-h-14 w-full min-w-0 items-start gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-4 py-3.5 text-left type-body font-medium outline-none transition-[border-color,background-color] duration-[var(--ds-state)] ease-[var(--ds-ease)] enabled:hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
                state === "picked" && "border-foreground bg-[var(--ds-tint)]",
                state === "right" && "border-foreground bg-status-success-bg text-status-success-fg",
                state === "near" && "border-foreground bg-status-pending-bg text-status-pending-fg",
                state === "wrong" && "border-foreground bg-status-alert-bg text-status-alert-fg",
                state === "rest" && "opacity-60",
              )}
            >
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{c.text}</span>
              {/* Words, not only a fill, say which was yours and which was best. */}
              {fb && mine ? <span className="shrink-0 type-caption font-bold">Your pick</span> : fb && best ? <span className="shrink-0 type-caption font-bold">Best</span> : null}
              {picked === null ? (
                <span aria-hidden>
                  <Kbd>{k + 1}</Kbd>
                </span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
