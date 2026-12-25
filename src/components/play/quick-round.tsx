"use client";

import { AskHere } from "@/components/doubts/ask-here";
import { questionKey } from "@/lib/doubts/place";
import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, X } from "lucide-react";
import { QuestionBody } from "@/app/(dashboard)/prep/question";
import { ProgressLine, primaryButton, textButton } from "@/components/ds";
import { PendingRing } from "@/components/ds/save";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { useReaction } from "@/components/reactions/use-reaction";
import { useHotkeys } from "@/lib/games-sims/ui/kit";
import { haptic } from "@/lib/haptics";
import { SochSpot } from "@/components/soch";
import { aboutOf } from "@/lib/soch/places";
import { creditServerPlay } from "@/lib/learn/credit-play";
import { QUIZ_TOPICS, type AnswerQuiz, type DealQuiz, type QuizDeal, type QuizEnd, type QuizMode, type QuizReveal, type QuizTopic, type QuizView, type StudyChoice, type StudyTopicId } from "@/lib/quick/types";
import { cn } from "@/lib/utils";
import { ChangeTopic, type TopicGroup } from "./change-topic";
import { FOCUS_BLOCK, useFocusOnStep } from "./feedback";
import { RoundEnd } from "./round-end";

/**
 * One round of ten, for Quick quiz and Revise today. The first question is on
 * the page when it opens. A tap answers at once: the choice fills, then the
 * server's mark lands on it, and the next question is already here.
 */

type Play = { token: string; total: number; topic: Topic; q: QuizView };
type Topic = QuizTopic | StudyTopicId;
const LOST = "That did not go through. Tap your answer again.";
const NO_DEAL = "The next round did not load. Try again.";

const option =
  "ds-press relative flex min-h-14 w-full min-w-0 items-center gap-3 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] bg-card px-4 py-3 text-left type-body font-medium outline-none transition-[border-color,background-color] duration-[var(--ds-state)] ease-[var(--ds-ease)] enabled:hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring";

export function QuickRound({ mode, first, deal, answer, others = [], after }: { mode: QuizMode; first: QuizDeal; deal: DealQuiz; answer: AnswerQuiz; /** Other ways to play, in the sheet. */ others?: TopicGroup[]; /** Under the end of a round (Revise: what else is due). */ after?: React.ReactNode }) {
  const [play, setPlay] = React.useState<Play | null>(() => playOf(first));
  const [empty, setEmpty] = React.useState(first.ok && "empty" in first);
  const [error, setError] = React.useState<string | null>(first.ok ? null : first.error);
  const [picked, setPicked] = React.useState<number | null>(null);
  const [reveal, setReveal] = React.useState<QuizReveal | null>(null);
  const [ahead, setAhead] = React.useState<{ token: string; q: QuizView | null; end?: QuizEnd } | null>(null);
  const [end, setEnd] = React.useState<QuizEnd | null>(null);
  const [marks, setMarks] = React.useState<boolean[]>([]);
  const [busy, setBusy] = React.useState(false);
  /** Revise: the Study topics to pick from, as the first answer listed them. */
  const [study] = React.useState<StudyChoice[]>(() => (first.ok && first.study) || []);
  const inflight = React.useRef(false);
  /** The next round, asked for as soon as this one ends, so "Next round" opens at once. */
  const waiting = React.useRef<Promise<QuizDeal> | null>(null);
  const reaction = useReaction("quiz");
  /** Every question of this round, so a heavy one keeps Soch away from its end too. */
  const [asked, setAsked] = React.useState("");
  const router = useRouter();

  const ask = (topic: Topic, more?: boolean): Promise<QuizDeal> => deal({ mode, topic, ...(more ? { more } : {}) }).catch(() => ({ ok: false as const, error: NO_DEAL }));

  async function start(topic: Topic, opts: { more?: boolean; ready?: boolean } = {}) {
    if (inflight.current) return;
    inflight.current = true;
    setBusy(true);
    setError(null);
    const d = await ((opts.ready && waiting.current) || ask(topic, opts.more));
    waiting.current = null;
    inflight.current = false;
    setBusy(false);
    if (!d.ok) return setError(d.error);
    reaction.reset();
    setPicked(null);
    setReveal(null);
    setAhead(null);
    setEnd(null);
    setMarks([]);
    setAsked("");
    setEmpty("empty" in d);
    setPlay(playOf(d));
  }

  async function choose(k: number) {
    if (!play || picked !== null || inflight.current) return;
    inflight.current = true;
    setPicked(k);
    setError(null);
    haptic("tap");
    const r = await answer({ token: play.token, n: play.q.n, pick: k, mode }).catch(() => null);
    inflight.current = false;
    if (!r || !r.ok) {
      setPicked(null);
      if (r?.ended) setPlay(null);
      return setError(r ? r.error : LOST);
    }
    setPicked(r.reveal.picked);
    setReveal(r.reveal);
    setAhead({ token: r.token, q: r.next, end: r.end });
    setMarks((m) => [...m, r.reveal.correct]);
    setAsked((a) => aboutOf(a, play.q));
    haptic(r.reveal.correct ? "success" : "warning");
    // A question about a patient or a heavy topic goes by without Soch (lib/soch/places).
    reaction.onAnswer(r.reveal.correct, { about: aboutOf(play.q) });
    if (r.end) {
      if (r.end.xp > 0) creditServerPlay(r.end.xp);
      waiting.current = ask(play.topic);
      // What is due and what is done changed: the pages kept in the browser are out of date.
      router.refresh();
    }
  }

  function next() {
    if (!play || !ahead) return;
    setPicked(null);
    setReveal(null);
    setAhead(null);
    if (ahead.q) setPlay({ ...play, token: ahead.token, q: ahead.q });
    else if (ahead.end) setEnd(ahead.end);
  }

  const topic = play?.topic ?? "all";
  const groups: TopicGroup[] = [{ choices: QUIZ_TOPICS.map((t) => ({ id: t.id, label: t.label, line: t.line, on: t.id === topic })) }, ...others];
  const one = study.find((c) => c.id === topic);
  // Revise opens on what is due. This is for the night before a test: ten on one topic, missed ones first.
  const change =
    mode === "quiz" ? (
      <ChangeTopic now={QUIZ_TOPICS.find((t) => t.id === topic)?.label} groups={groups} onPick={(id) => void start(id as QuizTopic)} />
    ) : (
      <ChangeTopic title="One topic" find now={one?.label ?? "What is due"} groups={study.length ? [{ choices: [{ id: "all", label: "What is due", on: !one }, ...study.map((c) => ({ id: c.id, label: c.label, on: c.id === topic }))] }] : []} onPick={(id) => void start(id as Topic)} />
    );
  const wrongLine = error ? (
    <p role="alert" className="rounded-[var(--ds-radius)] bg-status-alert-bg px-4 py-3 type-small font-semibold text-status-alert-fg">
      {error}
    </p>
  ) : null;

  if (end)
    return (
      <RoundEnd about={aboutOf(topic, asked)} right={end.right} total={end.total} missed={end.missed} againLabel={mode === "revise" ? "Next ones" : "Next round"} onAgain={() => void start(topic, { ready: true })} busy={busy} error={wrongLine} change={change}>
        {after}
      </RoundEnd>
    );

  if (!play) {
    return (
      <div className="flex flex-col gap-5">
        {wrongLine}
        {empty ? (
          <div className="flex min-w-0 items-center gap-4">
            <SochSpot place="clear" className="shrink-0" />
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="type-h2">Nothing is due today</h2>
              <p className="type-body text-muted-foreground">Questions you miss come back here when it is time.</p>
            </div>
          </div>
        ) : null}
        <button type="button" disabled={busy} aria-busy={busy} onClick={() => void start(topic, { more: mode === "revise" && empty })} className={cn(primaryButton, "w-full sm:w-fit")}>
          {mode === "revise" && empty ? "Practise my weak topics" : "New round"}
          {busy ? <PendingRing delayMs={0} /> : <ArrowRight className="size-5" aria-hidden />}
        </button>
        {empty ? <div className="w-fit">{change}</div> : null}
        {empty ? after : null}
      </div>
    );
  }

  const summary = one?.note ? (
    <Link href={`/study/notes/${one.note}`} className={textButton}>
      Open the one page summary <ArrowRight aria-hidden />
    </Link>
  ) : null;
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {one ? (
        <p className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 type-body font-semibold">
          {one.label}
          {summary}
        </p>
      ) : null}
      <Question key={play.q.n + play.token.slice(-6)} q={play.q} total={play.total} marks={marks} picked={picked} reveal={reveal} last={!!ahead && !ahead.q} change={change} error={wrongLine} dealing={busy} onPick={(k) => void choose(k)} onNext={next} />
    </div>
  );
}

function playOf(d: QuizDeal): Play | null {
  return d.ok && !("empty" in d) ? { token: d.token, total: d.total, topic: d.topic, q: d.question } : null;
}

function Question({ q, total, marks, picked, reveal, last, change, error, dealing, onPick, onNext }: { q: QuizView; total: number; marks: boolean[]; picked: number | null; reveal: QuizReveal | null; last: boolean; change: React.ReactNode; error: React.ReactNode; dealing: boolean; onPick: (k: number) => void; onNext: () => void }) {
  const top = useFocusOnStep<HTMLDivElement>(q.n);
  useHotkeys(Object.fromEntries(q.options.map((_, k) => [String(k + 1), () => onPick(k)])), picked === null);
  return (
    <div className={cn("flex flex-col gap-5", dealing && "opacity-60 transition-opacity duration-[var(--ds-state)]")}>
      <div className="flex min-w-0 items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="mb-1.5 flex min-w-0 flex-wrap items-baseline gap-x-2 type-small text-muted-foreground">
            <span className="font-semibold text-foreground">{q.topic}</span>
            {q.again ? <span>You missed this one before</span> : null}
          </p>
          <ProgressLine pct={(marks.length / total) * 100} label={`Question ${q.n + 1} of ${total}`} size="sm" />
        </div>
        {change}
      </div>

      <div ref={top} tabIndex={-1} className={cn(FOCUS_BLOCK, "ds-reveal flex min-w-0 flex-col gap-4 rounded-sm")}>
        {q.exam ? (
          <QuestionBody q={q.exam} v2 />
        ) : (
          <>
            {q.case ? <p className="rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4 py-3.5 type-body whitespace-pre-line [overflow-wrap:anywhere]">{q.case}</p> : null}
            {q.lines?.length ? (
              <ul aria-label="Prescription" className="flex flex-col divide-y divide-[var(--ds-hairline)] rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] px-4 type-body">
                {q.lines.map((l) => (
                  <li key={l} className="py-2.5 [overflow-wrap:anywhere]">
                    {l}
                  </li>
                ))}
              </ul>
            ) : null}
            <h2 className="max-w-[65ch] type-h3 [overflow-wrap:anywhere]">{q.prompt}</h2>
          </>
        )}
      </div>

      <div role="group" aria-label="Answers" className="grid gap-2.5">
        {q.options.map((o, k) => {
          const state = reveal ? (k === reveal.answer ? "right" : k === picked ? "wrong" : "rest") : k === picked ? "picked" : "open";
          return (
            <button
              key={o}
              type="button"
              disabled={picked !== null}
              aria-busy={state === "picked"}
              // The right choice pops, a wrong pick shakes a little (globals.css).
              data-answer={state === "right" || state === "wrong" ? state : undefined}
              onClick={() => onPick(k)}
              className={cn(option, state === "picked" && "border-foreground bg-[var(--ds-tint)]", state === "right" && "border-foreground bg-status-success-bg text-status-success-fg", state === "wrong" && "border-foreground bg-status-alert-bg text-status-alert-fg", state === "rest" && "opacity-60")}
            >
              <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full type-caption font-bold", state === "right" || state === "wrong" ? "bg-foreground text-background" : "bg-[var(--ds-tint)]")}>
                {state === "right" ? <Check className="size-4" strokeWidth={3} /> : state === "wrong" ? <X className="size-4" strokeWidth={3} /> : k + 1}
              </span>
              <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{o}</span>
              {state === "right" ? <span className="sr-only">, the right answer</span> : state === "wrong" ? <span className="sr-only">, your answer</span> : null}
            </button>
          );
        })}
      </div>
      {error}
      {reveal ? <Feedback q={q} reveal={reveal} last={last} onNext={onNext} /> : null}
    </div>
  );
}

/** Kind and plain: what was right, then why their own choice does not fit, then why the right one does. */
function Feedback({ q, reveal, last, onNext }: { q: QuizView; reveal: QuizReveal; last: boolean; onNext: () => void }) {
  return (
    <div className="ds-reveal flex flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
      <div role="status" className="flex flex-col gap-2">
        <p className="type-h3">{reveal.correct ? "Right" : "Not quite"}</p>
        {!reveal.correct && reveal.whyNot ? (
          <p className="type-body [overflow-wrap:anywhere]">
            <span className="font-semibold">Why not “{q.options[reveal.picked]}”? </span>
            {reveal.whyNot}
          </p>
        ) : null}
        {!reveal.correct ? (
          <p className="type-body [overflow-wrap:anywhere]">
            <span className="font-semibold">Right answer: </span>
            {q.options[reveal.answer]}
          </p>
        ) : null}
        <p className="max-w-[65ch] type-body [overflow-wrap:anywhere]">{reveal.why}</p>
      </div>
      {reveal.learn ? (
        <Link href={reveal.learn.href} target="_blank" className={cn(textButton, "w-fit")}>
          {reveal.learn.label}
        </Link>
      ) : null}
      <AskHere place={{ at: "quiz", page: "Quick quiz", part: q.topic, q: { key: questionKey("quiz", `${q.case ?? ""} ${q.prompt}`), text: [q.case, q.prompt].filter(Boolean).join(" "), right: q.options[reveal.answer], pick: q.options[reveal.picked] } }} />
      <ThumbBar label="Next step">
        <button type="button" autoFocus onClick={onNext} className={cn(primaryButton, "w-full")}>
          {last ? "See how you did" : "Next"} <ArrowRight className="size-5" aria-hidden />
        </button>
      </ThumbBar>
    </div>
  );
}
