"use client";

import { historyFor, noteAnswer, useToolHistory } from "@/lib/history/client";
import { arrangeCases } from "@/lib/cases/fresh";
import type { CaseContext } from "@/lib/cases/server";
import { clearCaseProgress, saveCaseProgress, useCaseProgress } from "@/lib/cases/progress-client";
import { CaseMarkTag, RecycleNote } from "@/components/cases/case-mark";
import * as React from "react";
import { startHowTo, useHowTo } from "@/components/help/how-to";
import { haptic } from "@/lib/haptics";
import type { ClinicExpert, ClinicLine } from "@/lib/practice/clinic-split";
import { loadClinicExpert } from "./actions";
import { EndReaction } from "@/components/reactions/graphics";
import type { Mood } from "@/lib/reactions/stickers";
import { trySave } from "@/lib/save/client";
import { Timer } from "lucide-react";
import { cn } from "@/lib/utils";
import { FOCUS_BLOCK, moments as mo, SrStatus, useFocusOnStep, useFocusWhen } from "@/components/play/feedback";

const PRIMARY = "inline-flex min-h-11 items-center justify-center rounded-md border-2 border-border bg-primary px-4 py-2 text-small font-semibold text-primary-foreground hard-shadow-sm transition-[transform,translate,scale] duration-fast ease-snappy active:translate-y-px active:hard-shadow-none";

const SKIP = new Set(["disorder", "disorders", "syndrome", "related", "induced", "other", "without", "major", "acute", "chronic", "primary", "secondary", "presentation", "features", "reconsider", "atypical", "early", "onset", "illness", "state"]);
/** Word stems that name a diagnosis (first 6 letters of 5+ letter words, minus filler like "disorder"). */
function keyWords(text: string): string[] {
  return (text.toLowerCase().match(/[a-z]{5,}/g) ?? []).filter((w) => !SKIP.has(w)).map((w) => w.slice(0, 6));
}

/**
 * A light check for the reaction only (nothing is scored here): did the typed
 * differential name the expert's first diagnosis (right), another one on the
 * list (partly right), or none (no reaction, since it may be a fair synonym)?
 */
export function differentialMatch(typed: string, expert: readonly string[]): "top" | "listed" | "none" {
  const mine = new Set(keyWords(typed));
  if (!mine.size) return "none";
  const hit = (d: string) => keyWords(d).some((w) => mine.has(w));
  if (expert[0] && hit(expert[0])) return "top";
  return expert.some(hit) ? "listed" : "none";
}

/**
 * The finish sticker. Nothing is scored, so finishing is a win: happy when the
 * differential names the expert's first diagnosis or any fair attempt, the
 * crying thumbs up when it only names one lower on the list, sad when it is blank.
 */
export function clinicMood(typed: string, expert: readonly string[]): Mood {
  if (!typed.trim()) return "wrong";
  const m = differentialMatch(typed, expert);
  return m === "top" ? "streak" : m === "listed" ? "near" : "right";
}

/**
 * `start` is picked on the server for each visit, so a returning student does
 * not open on the same one-liner every time (there are over 140).
 */
/** `order`: one-liner ids in answer-history order (src/lib/history), picked on the server; Next walks it. */
/** A one-liner left half way (saved progress, src/lib/cases). */
type Saved = { phase: "type"; seconds: number; differential: string; nextQuestion: string };

/**
 * `deck`: every case's one-liner only (id and line, in the bank's order). The
 * expert's side of a case is asked for from the server once the student
 * compares or the clock runs out, so the answers never sit in the browser.
 */
export function TwoMinuteClinic({ deck, start = 0, order, ctx }: { deck: readonly ClinicLine[]; start?: number; order?: string[]; ctx?: CaseContext }) {
  const [seq] = React.useState(() => (order ?? []).map((id) => deck.findIndex((c) => c.id === id)).filter((i) => i >= 0));
  const [itemIdx, setItemIdx] = React.useState(() => (seq.length ? seq[0] : ((Math.floor(start) % deck.length) + deck.length) % deck.length));
  /** The next one-liner: on through the order, skipping any done in this browser meanwhile (unless every one is done). */
  const advance = (i: number) => {
    if (!seq.length) return (i + 1) % deck.length;
    const h = historyFor("two-minute");
    const at = seq.indexOf(i);
    const after = [...seq.slice(at + 1), ...seq.slice(0, Math.max(0, at))];
    return after.find((k) => !h.has(deck[k].id)) ?? after[0] ?? i;
  };
  const history = useToolHistory("two-minute", ctx?.history);
  const progress = useCaseProgress("two-minute", ctx?.progress);
  // A one-liner left half way opens where it was (the server's copy, so the first screen matches).
  const [first] = React.useState(() => {
    const row = ctx?.progress.rows.find((r) => r.item === deck[itemIdx]?.id && r.state !== null);
    const s = row?.state as Saved | undefined;
    return s && s.phase === "type" ? s : null;
  });
  const [phase, setPhase] = React.useState<"read" | "type" | "compare">(first ? "type" : "read");
  const [seconds, setSeconds] = React.useState(first ? Math.max(1, Math.min(120, Number(first.seconds) || 120)) : 120);
  const [differential, setDifferential] = React.useState(first?.differential ?? "");
  const [nextQuestion, setNextQuestion] = React.useState(first?.nextQuestion ?? "");
  const item = deck[itemIdx];
  // The expert's side of the open case, fetched when the comparison shows (null: it did not load).
  const [got, setGot] = React.useState<{ id: string; expert: ClinicExpert | null } | null>(null);
  const [tries, setTries] = React.useState(0);
  React.useEffect(() => {
    if (phase !== "compare") return;
    let live = true;
    const id = item.id;
    loadClinicExpert(id).then(
      (expert) => { if (live) setGot({ id, expert: expert && expert.id === id ? expert : null }); },
      () => { if (live) setGot({ id, expert: null }); },
    );
    return () => { live = false; };
  }, [phase, item.id, tries]);
  /** undefined while it loads, null when it did not load. */
  const expert = got && got.id === item.id ? got.expert : undefined;
  const now = ctx?.now ?? 0;
  const student = ctx?.student ?? "";
  const marks = React.useMemo(() => arrangeCases(deck, (c) => c.id, { history, now, student, started: progress.started }), [deck, history, now, student, progress.started]);
  const mark = marks.list.find((x) => x.id === item.id)?.mark ?? "new";

  // Keep the place saved while typing (ten-second steps for the clock).
  const tick = Math.floor(seconds / 10);
  React.useEffect(() => {
    if (phase !== "type") return;
    saveCaseProgress("two-minute", item.id, { phase: "type", seconds, differential, nextQuestion } satisfies Saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- the clock saves every ten seconds, not every second
  }, [phase, item.id, differential, nextQuestion, tick]);
  // The clock stops while the how-to is open.
  const { open: paused } = useHowTo("two-minute-clinic");

  React.useEffect(() => {
    if (phase !== "type" || paused) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(id);
          setPhase("compare");
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, paused]);

  // Focus follows the three steps: the first box when the clock starts, the comparison when it shows, the new line after Next.
  const diffRef = useFocusWhen<HTMLTextAreaElement>(phase === "type");
  const compareRef = useFocusWhen(phase === "compare");
  const lineRef = useFocusOnStep<HTMLParagraphElement>(itemIdx);

  const mmss = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  // Said aloud only at the marks that matter, never every second.
  const spoken = phase !== "type" ? "" : seconds === 60 ? "One minute left" : seconds === 30 ? "30 seconds left" : seconds === 10 ? "10 seconds left" : "";
  const low = seconds <= 30;

  return (
    <div className="space-y-4">
      {mark === "done" && marks.recycled && phase === "read" ? <RecycleNote /> : null}
      <div className="rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
        <div className="flex min-h-8 items-center justify-between gap-2">
          <span className="flex items-center gap-2">
            <span className="text-caption font-semibold uppercase tracking-wider text-muted-foreground">One-liner {itemIdx + 1}</span>
            {mark === "week" || mark === "started" ? <CaseMarkTag mark={mark} /> : null}
          </span>
          {phase === "type" ? (
            <span
              key={seconds === 30 || seconds === 10 ? seconds : "clock"}
              role="timer"
              aria-label={`${seconds} seconds left`}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md border-2 border-foreground px-2 py-0.5 font-pix text-body tabular-nums",
                low ? "bg-foreground text-background" : "bg-card",
                (seconds === 30 || seconds === 10) && mo.bump,
              )}
            >
              <Timer className="size-4" aria-hidden />
              {mmss}
            </span>
          ) : null}
        </div>
        <SrStatus>{spoken}</SrStatus>
        <p ref={lineRef} tabIndex={-1} className={cn("mt-3 rounded-sm text-body font-medium", FOCUS_BLOCK)}>
          {item.line}
        </p>

        {phase === "read" ? (
          <button
            type="button"
            onClick={() => { startHowTo("two-minute-clinic"); setPhase("type"); setSeconds(120); haptic("tap"); }}
            className={cn(PRIMARY, "mt-4")}
          >
            Start the clock
          </button>
        ) : null}
      </div>

      {phase === "type" ? (
        <div className="space-y-3 rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5">
          <div>
            <label className="text-small font-medium" htmlFor="diff">Your differential (top 2-3)</label>
            <textarea enterKeyHint="enter"
              id="diff"
              ref={diffRef}
              value={differential}
              onChange={(e) => setDifferential(e.target.value)}
              rows={2}
              placeholder="e.g. Depression, adjustment disorder, anaemia"
              className="mt-1 w-full resize-none rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring sm:text-small"
            />
          </div>
          <div>
            <label className="text-small font-medium" htmlFor="nextq">Your next question</label>
            <textarea enterKeyHint="enter"
              id="nextq"
              value={nextQuestion}
              onChange={(e) => setNextQuestion(e.target.value)}
              rows={2}
              placeholder="e.g. 'How have you been sleeping lately?'"
              className="mt-1 w-full resize-none rounded-md border-2 border-border bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring sm:text-small"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setPhase("compare");
              // Done once compared (there is no right or wrong here): it goes behind the ones not done yet.
              noteAnswer("two-minute", item.id, null);
              clearCaseProgress("two-minute", item.id);
              haptic("success");
              // Retention loop: completing the daily drill keeps the streak alive.
              void trySave(() => fetch("/api/practice/clinic/complete", { method: "POST" }), "Clinic streak");
            }}
            className={cn(PRIMARY, "w-full")}
          >
            Compare with the expert
          </button>
        </div>
      ) : null}

      {phase === "compare" ? (
        <div ref={compareRef} tabIndex={-1} className={cn("space-y-3 rounded-lg border-2 border-border bg-card p-4 hard-shadow-sm sm:p-5", FOCUS_BLOCK, mo.step)}>
          {expert ? <EndReaction mood={clinicMood(differential, expert.expertDifferential)} seed={item.id} /> : null}
          {seconds === 0 ? (
            <p className="flex items-center gap-1.5 text-small font-semibold">
              <Timer className="size-4" aria-hidden />
              Time is up.
            </p>
          ) : null}
          <h2 className="text-base font-semibold">Expert comparison</h2>
          <div style={{ ["--i" as string]: 1 }}>
            <p className="text-small font-medium text-muted-foreground">Your differential</p>
            <p className="text-small">{differential || "Nothing typed"}</p>
          </div>
          {expert ? (
            <>
              <div style={{ ["--i" as string]: 2 }}>
                <p className="text-small font-medium text-muted-foreground">Expert differential</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-small">
                  {expert.expertDifferential.map((d, i) => (
                    <li key={i}>{d}</li>
                  ))}
                </ul>
              </div>
              <div style={{ ["--i" as string]: 3 }}>
                <p className="text-small font-medium text-muted-foreground">Best next question</p>
                <p className="text-small">{expert.expertNext}</p>
              </div>
              <div className="rounded-md border border-border bg-secondary/60 p-3 text-small" style={{ ["--i" as string]: 4 }}>
                <span className="font-semibold">The lesson: </span>{expert.lesson}
              </div>
            </>
          ) : expert === null ? (
            <div role="alert" className="space-y-2 text-small">
              <p>The expert answer did not load.</p>
              <button type="button" onClick={() => { setGot(null); setTries((n) => n + 1); }} className="inline-flex min-h-11 items-center font-semibold text-link underline underline-offset-4">
                Try again
              </button>
            </div>
          ) : (
            <p role="status" className="text-small text-muted-foreground">Loading the expert answer.</p>
          )}
          <button
            type="button"
            onClick={() => {
              // The clock ran out (it skipped the Compare button): this one is done too.
              if (seconds === 0) {
                noteAnswer("two-minute", item.id, null);
                clearCaseProgress("two-minute", item.id);
              }
              setItemIdx(advance);
              setPhase("read");
              setDifferential(""); setNextQuestion("");
              haptic("tap");
            }}
            className={cn(PRIMARY, "w-full")}
          >
            Next one-liner
          </button>
        </div>
      ) : null}
    </div>
  );
}
