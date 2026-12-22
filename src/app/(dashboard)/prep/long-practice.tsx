"use client";

import { noteAnswer } from "@/lib/history/client";
import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, BookOpen, Bookmark, BookmarkCheck, Check, Eye, Pencil, RotateCcw } from "lucide-react";
import { selfMark } from "@/lib/prep/long";
import { DRAFT_MAX, draftKey, parseList, setInList, ticksKey, useIdList, useStored, writeStored } from "@/lib/prep/long-store";
import { countWords } from "@/lib/course/words";
import { useGrow } from "@/lib/hooks/use-grow";
import { cn } from "@/lib/utils";
import { btnInk, btnPlain, btnPrimary, card } from "./ui";

export type LongPracticeProps = {
  id: string;
  /** The signed-in person: what they write, tick and save is kept on this device under their own name only. */
  viewerId: string;
  plan: string[];
  keyPoints: string[];
  pitfalls?: string[];
  /** The model answer, already rendered. */
  answer: React.ReactNode;
  study: { href: string; label: string } | null;
  prev: string | null;
  next: string | null;
  /** The way on after the topic's last answer: back to the topic's list. */
  done?: { href: string; label: string };
};

const toggle =
  "inline-flex min-h-11 items-center gap-1.5 rounded-md border-2 border-foreground px-3 text-sm font-bold transition-transform duration-150 active:translate-y-px motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60";

/** The typing box: 2px ink like the buttons beside it, grows with the text up to most of the screen. */
const box =
  "block min-h-44 max-h-[70vh] w-full min-w-0 resize-none rounded-md border-2 border-foreground bg-card px-3 py-2.5 text-base leading-relaxed text-foreground outline-none [field-sizing:content] placeholder:text-muted-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60";

/**
 * One long answer, in the order it is learnt: write your own, then see the
 * plan, tick the key points your answer had, read the full answer, and see
 * where marks are lost. The plan never shows before you try. Writing is never required: Show answer always works. What is typed
 * stays on this device (long-store) and is there on the next visit. No timer,
 * no lock.
 */
export function LongPractice({ id, viewerId, plan, keyPoints, pitfalls, answer, study, prev, next, done }: LongPracticeProps) {
  const [shown, setShown] = React.useState(false);
  const onward = next ? { href: next, label: "Next" } : (done ?? null);
  const ticksRaw = useStored(ticksKey(viewerId, id));
  const ticks = React.useMemo(() => new Set(parseList<number>(ticksRaw, "number")), [ticksRaw]);
  const saved = useIdList(viewerId, "saved").includes(id);
  const again = useIdList(viewerId, "again").includes(id);
  const mark = selfMark(keyPoints.length, ticks);
  const answerRef = React.useRef<HTMLHeadingElement>(null);
  const mine = useStored(draftKey(viewerId, id)) ?? "";
  const [editing, setEditing] = React.useState(false);
  const areaId = React.useId();
  const words = countWords(mine);
  const writing = !shown || editing;
  // Grows with the text in every browser.
  const areaRef = useGrow(mine, writing);

  function reveal() {
    setShown(true);
    // Answer history: opened (graded later from the ticks, when there are key points).
    noteAnswer("long", id, null);
    // Move focus to the answer once it is on screen.
    requestAnimationFrame(() => answerRef.current?.focus());
  }

  function tick(i: number, on: boolean) {
    const n = new Set(ticks);
    if (on) n.add(i);
    else n.delete(i);
    writeStored(ticksKey(viewerId, id), n.size ? JSON.stringify([...n].sort((a, b) => a - b)) : null);
  }

  return (
    <div className="min-w-0 space-y-5">
      {writing ? (
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor={areaId} className="text-sm font-bold">
            Your answer
          </label>
          <textarea
            ref={areaRef}
            id={areaId}
            value={mine}
            maxLength={DRAFT_MAX}
            rows={6}
            placeholder="Write it here, then compare."
            aria-describedby={`${areaId}-note`}
            onChange={(e) => writeStored(draftKey(viewerId, id), e.target.value ? e.target.value : null)}
            className={box}
          />
          <p id={`${areaId}-note`} className="flex min-h-5 min-w-0 flex-wrap justify-between gap-x-4 gap-y-0.5 text-sm text-muted-foreground">
            {mine.trim() ? (
              <>
                <span className="tabular-nums">{mine.length >= DRAFT_MAX * 0.8 ? `${mine.length.toLocaleString("en-IN")} of ${DRAFT_MAX.toLocaleString("en-IN")} letters` : words === 1 ? "1 word" : `${words} words`}</span>
                <span>Kept on this device</span>
              </>
            ) : null}
          </p>
          {editing ? (
            <button type="button" className={cn(btnPlain, "self-start")} onClick={() => setEditing(false)}>
              <Check className="size-4" aria-hidden /> Done
            </button>
          ) : null}
        </div>
      ) : mine.trim() ? (
        <section aria-labelledby="my-answer" className={cn(card, "min-w-0 space-y-2 p-4 sm:p-5")}>
          <div className="flex min-w-0 items-center justify-between gap-3">
            <h2 id="my-answer" className="text-h3">
              Your answer
            </h2>
            <button
              type="button"
              className="-my-2 inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md px-1 text-sm font-bold text-link hover:underline focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
              onClick={() => {
                setEditing(true);
                requestAnimationFrame(() => areaRef.current?.focus());
              }}
            >
              <Pencil className="size-4" aria-hidden /> Change
            </button>
          </div>
          <p className="whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">{mine}</p>
        </section>
      ) : null}

      {!shown ? (
        <button type="button" className={cn(btnPrimary, "w-full text-base")} onClick={reveal}>
          <Eye className="size-4" aria-hidden /> Show answer
        </button>
      ) : (
        <div className="min-w-0 space-y-5">
          {/* Focus lands here, on the first thing the student compares with. */}
          <h2 ref={answerRef} tabIndex={-1} className="sr-only">
            Compare your answer
          </h2>
          {plan.length ? (
            <section aria-labelledby="the-plan" className="min-w-0 space-y-2">
              <h2 id="the-plan" className="text-h3">
                The plan
              </h2>
              <ol className="list-decimal space-y-1 pl-6 [overflow-wrap:anywhere]">
                {plan.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
            </section>
          ) : null}

          {keyPoints.length ? (
            <fieldset className={cn(card, "min-w-0 space-y-2")}>
              <legend className="sr-only">Tick what you covered</legend>
              <p className="text-h3" aria-hidden>
                Did you cover these?
              </p>
              <ul className="space-y-1.5">
                {keyPoints.map((k, i) => (
                  <li key={i}>
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md px-1 py-2 hover:bg-secondary">
                      <input type="checkbox" checked={ticks.has(i)} onChange={(e) => tick(i, e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[var(--foreground)]" />
                      <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{k}</span>
                    </label>
                  </li>
                ))}
              </ul>
              <p role="status" className="flex items-center gap-2 border-t-2 border-foreground/15 pt-3 font-bold">
                <Check className="size-4 shrink-0" aria-hidden /> {mark.text}
              </p>
            </fieldset>
          ) : null}

          <section aria-labelledby="model-answer" className={cn(card, "min-w-0 space-y-3 p-4 sm:p-5")}>
            <h2 id="model-answer" className="text-h3">
              The full answer
            </h2>
            {answer}
          </section>

          {pitfalls?.length ? (
            <section aria-labelledby="pitfalls" className="space-y-2 rounded-md border-2 border-status-alert-fg bg-status-alert-bg p-4 text-status-alert-fg">
              <h2 id="pitfalls" className="font-bold">
                Common mistakes
              </h2>
              <ul className="list-disc space-y-1 pl-5 [overflow-wrap:anywhere]">
                {pitfalls.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button type="button" aria-pressed={saved} onClick={() => setInList(viewerId, "saved", id, !saved)} className={cn(toggle, saved ? "bg-foreground text-background" : "bg-card")}>
          {saved ? <BookmarkCheck className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
          {saved ? "Saved" : "Save for later"}
        </button>
        <button
          type="button"
          aria-pressed={again}
          onClick={() => setInList(viewerId, "again", id, !again)}
          className={cn(toggle, again ? "bg-foreground text-background" : shown && mark.covered < mark.total ? "bg-primary text-primary-foreground" : "bg-card")}
        >
          <RotateCcw className="size-4" aria-hidden />
          {again ? "In Practise again" : "Practise again"}
        </button>
      </div>

      <nav aria-label="More long answers" className="grid grid-cols-2 gap-2.5">
        {prev ? (
          <Link href={prev} className={btnPlain}>
            <ArrowLeft className="size-4" aria-hidden /> Previous
          </Link>
        ) : (
          <span />
        )}
        {onward ? (
          <Link href={onward.href} className={btnInk} onClick={() => (shown && mark.total ? noteAnswer("long", id, mark.covered / mark.total >= 0.6) : undefined)}>
            {onward.label} <ArrowRight className="size-4" aria-hidden />
          </Link>
        ) : null}
      </nav>

      {study ? (
        <Link href={study.href} className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-link hover:underline [overflow-wrap:anywhere]">
          <BookOpen className="size-4 shrink-0" aria-hidden /> {study.label}
        </Link>
      ) : null}
    </div>
  );
}
