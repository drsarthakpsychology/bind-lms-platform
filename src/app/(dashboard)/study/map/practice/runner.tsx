"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, RotateCcw, X } from "lucide-react";
import { BothLines } from "@/components/learn/both-lines";
import { cn } from "@/lib/utils";
import { AskHere } from "@/components/doubts/ask-here";
import { answerPractice } from "../actions";
import { QuestionView, type Pick, type QView } from "../question";
import { btnPlain, btnPrimary } from "../ui";
import { ThumbBar } from "@/components/mobile/thumb-bar";
import { aboutOf } from "@/lib/soch/places";
import { useReaction } from "@/components/reactions/use-reaction";
import { EmptySticker, EndReaction, ScoreDial, StreakMeter } from "@/components/reactions/graphics";
import { queueSave, trySave } from "@/lib/save/client";

export type PracticeQ = QView & { answer: number | boolean; student: string; clinician: string; label: string };

/** An answer in words. */
const said = (q: PracticeQ, p: number | boolean | null): string | undefined => (typeof p === "boolean" ? (p ? "True" : "False") : p === null ? undefined : q.options?.[p]);

/** A short adaptive round: answer, see why, next. Every answer is saved to the student model. */
export function PracticeRunner({ questions, title, saving }: { questions: PracticeQ[]; title: string; saving: boolean }) {
  const router = useRouter();
  const [idx, setIdx] = React.useState(0);
  const [picked, setPicked] = React.useState<Pick>(null);
  const [checked, setChecked] = React.useState(false);
  const [right, setRight] = React.useState(0);
  const [refreshing, startRefresh] = React.useTransition();
  const [streak, setStreak] = React.useState(0);
  const reaction = useReaction("map");
  const startedAt = React.useRef(0);
  const heading = React.useRef<HTMLHeadingElement>(null);
  const feedback = React.useRef<HTMLDivElement>(null);
  const first = React.useRef(true);

  React.useEffect(() => {
    startedAt.current = Date.now();
    if (first.current) {
      first.current = false;
      return;
    }
    heading.current?.focus();
  }, [idx]);

  React.useEffect(() => {
    if (checked) feedback.current?.focus();
  }, [checked]);

  if (!questions.length) {
    return (
      <div className="rounded-lg border-2 border-foreground bg-card p-5">
        <EmptySticker soch="empty" sticker="praying-dog" title="No questions for this yet." />
        <Link href="/study/map" className={cn(btnPlain, "mt-4")}>
          <ArrowLeft className="size-4" aria-hidden /> Back to your map
        </Link>
      </div>
    );
  }

  const done = idx >= questions.length;
  if (done) {
    return (
      <div className="space-y-5 rounded-lg border-2 border-foreground bg-card p-5 hard-shadow-md sm:p-6">
        <p className="text-eyebrow text-link">Round done</p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
          <ScoreDial right={right} total={questions.length} />
          <EndReaction right={right} total={questions.length} round="map" about={aboutOf(title, questions)} className="min-w-0 flex-1 basis-56" />
        </div>
        <p className="sr-only">
          {right} of {questions.length} right
        </p>
        <p className="text-muted-foreground">
          {saving ? "Your map has been updated. The next round adapts to these answers." : "Preview only: answers are not saved for staff accounts."}
        </p>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={btnPrimary} disabled={refreshing} onClick={() => startRefresh(() => router.refresh())}>
            <RotateCcw className="size-4" aria-hidden /> {refreshing ? "Picking questions…" : "Another round"}
          </button>
          <Link href="/study/map" className={btnPlain}>
            <ArrowLeft className="size-4" aria-hidden /> Back to your map
          </Link>
        </div>
      </div>
    );
  }

  const q = questions[idx];
  const ok = checked && picked === q.answer;

  function check(p: Pick = picked) {
    if (p === null || checked) return;
    const isRight = p === q.answer;
    setPicked(p);
    setChecked(true);
    if (isRight) setRight((r) => r + 1);
    setStreak((n) => (isRight ? n + 1 : 0));
    reaction.onAnswer(isRight, { about: aboutOf(title, q) });
    const ms = Math.max(0, Math.min(3_600_000, Date.now() - startedAt.current));
    // Saved through the outbox (a plain fetch), not a Server Action: Next runs
    // Server Actions one at a time, so a save still on its way would hold up
    // the next tap that needs the server ("Another round"). Old path as fallback.
    const save = { item: q.id, choice: p, ms: Math.round(ms) };
    if (!queueSave("practice", `${q.id}:${Date.now()}`, save)) void trySave(() => answerPractice(save), "Practice answer");
  }

  function next() {
    setIdx((i) => i + 1);
    setPicked(null);
    setChecked(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-bold">
          <span className="sr-only">{title}: </span>Question {idx + 1}
        </p>
        <div className="flex items-center gap-2">
          {streak > 0 ? <StreakMeter streak={streak} /> : null}
        </div>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full border-2 border-foreground bg-card" aria-hidden>
        <div className="h-full origin-left bg-brand transition-transform duration-300 motion-reduce:transition-none" style={{ transform: `scaleX(${idx / questions.length})` }} />
      </div>
      <p className="text-caption text-muted-foreground">{q.label}</p>

      <QuestionView key={q.id} q={q} picked={picked} answer={checked ? q.answer : undefined} headingRef={heading} onPick={(p) => (q.kind === "tf" ? check(p) : setPicked(p))} />

      {!checked && q.kind === "mcq" ? (
        <ThumbBar label="Answer">
          <button type="button" className={cn(btnPrimary, "min-h-12 w-full text-base")} disabled={picked === null} onClick={() => check()}>
            {picked === null ? "Pick an answer" : "Check"}
          </button>
        </ThumbBar>
      ) : null}

      {checked ? (
        <div
          ref={feedback}
          tabIndex={-1}
          aria-live="polite"
          className={cn("scroll-mb-28 space-y-3 rounded-md border-2 border-foreground p-4 outline-none md:scroll-mb-0", ok ? "bg-status-success-bg text-status-success-fg" : "bg-status-alert-bg text-status-alert-fg")}
        >
          <p className="flex items-center gap-2 text-lg font-bold">
            {ok ? <Check className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />}
            {ok ? "Right" : "Not quite"}
          </p>
          <p className="text-foreground">
            <BothLines plain={q.student} sheet={q.clinician} />
          </p>
        </div>
      ) : null}
      {checked ? <AskHere key={q.id} place={{ at: "quiz", page: q.label, q: { key: q.id, text: q.text, right: said(q, q.answer), pick: said(q, picked) } }} /> : null}
      {checked ? (
        <ThumbBar label="Next step">
          <button type="button" className={cn(btnPrimary, "min-h-12 w-full text-base")} onClick={next}>
            {idx + 1 === questions.length ? "See how you did" : "Next"} <ArrowRight className="size-4" aria-hidden />
          </button>
        </ThumbBar>
      ) : null}
    </div>
  );
}
