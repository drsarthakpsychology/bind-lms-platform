"use client";

import { AskHere } from "@/components/doubts/ask-here";
import * as React from "react";
import Link from "next/link";
import { ArrowRight, Camera, Keyboard, Send } from "lucide-react";
import { Fold, Section, fieldClass, labelClass, primaryButton, quietButton, textButton } from "@/components/ds";
import { historyFor, noteAnswer, useHistoryPrefetch } from "@/lib/history/client";
import { haptic } from "@/lib/haptics";
import { useGrow } from "@/lib/hooks/use-grow";
import { checkPoints, type PointCheck } from "@/lib/prep/key-words";
import { BODY_MAX, historyItem, scoreOf, verdictOf, wordsIn, type SelfCheck, type WrittenTry } from "@/lib/prep/written";
import { sendMyTry } from "@/lib/prep/written-actions";
import type { WrittenItem } from "@/lib/prep/written-items";
import type { MyReview } from "@/lib/prep/written-server";
import { useWritten } from "@/lib/prep/written-store";
import { cn } from "@/lib/utils";
import { AnswerParts, OwnText, Photos, PointList, SaveWord, Score, Steps, Switch, Timer, num, panel, paperBox, paperFrame, paperStyle, softBox, type SectionView } from "./parts";

export type DeskProps = {
  owner: string;
  item: WrittenItem;
  minutes: number;
  sections: SectionView[];
  tries: WrittenTry[];
  reviews: MyReview[];
  photoUrls: Record<string, string>;
  /** Opens the next question of the same choice. */
  next: string;
};

type Step = "plan" | "write" | "check";
/** The most a five point list or an answer can get. */
export const outOf = (item: Pick<WrittenItem, "shape" | "marks">) => item.marks;
export const scoreFor = (item: Pick<WrittenItem, "shape" | "marks" | "pointMarks">, ticks: Iterable<number>) => Math.min(item.marks, scoreOf(item.pointMarks, ticks));

/** The first self mark: what we saw is ticked, the rest waits for the student. */
export const firstCheck = (checks: readonly PointCheck[] | null, total: number): SelfCheck => ({ ticks: checks?.flatMap((c, i) => (c.state === "seen" ? [i] : [])) ?? [], said: [], total, done: false });

/** The self mark to open Check with. Text changed since the last look: look again, and keep what the student said they wrote. */
export function openCheck(t: WrittenTry, points: readonly string[]): SelfCheck | null {
  const text = t.body?.v ?? "";
  const had = t.check;
  if (had && (had.v.done || !text.trim() || (t.body?.at ?? 0) <= had.at)) return null;
  const first = firstCheck(text.trim() ? checkPoints(points, text) : null, points.length);
  const said = had?.v.said ?? [];
  return { ...first, ticks: [...new Set([...first.ticks, ...said])].sort((a, b) => a - b), said: said.filter((i) => !first.ticks.includes(i)) };
}

/** Only opened, not answered. Never takes away an earlier mark. */
function noteSeen(item: WrittenItem) {
  const id = historyItem(item.kind, item.id);
  if (!historyFor("long").has(id)) noteAnswer("long", id, null);
}

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

/** Plan, write, check, improve. One thing to do at a time, said in plain words at the top of each step. */
export function LongDesk(p: DeskProps) {
  const { item } = p;
  useHistoryPrefetch("long");
  const w = useWritten({ owner: p.owner, kind: "long", item: item.id, points: item.points.length, initial: p.tries });
  const t = w.now;
  const body = t.body?.v ?? "";
  const photos = t.photos?.v ?? [];
  const wrote = !!body.trim() || photos.length > 0;
  const done = !!t.check?.v.done;
  const [picked, setPicked] = React.useState<Step | null>(null);
  const step: Step = picked ?? (done ? "check" : wrote ? "write" : "plan");
  const [paper, setPaper] = React.useState<boolean | null>(null);
  const onPaper = paper ?? (photos.length > 0 && !body.trim());
  const [showPlan, setShowPlan] = React.useState(false);
  const [showAll, setShowAll] = React.useState(false);
  const [plan, setPlan] = React.useState<string | null>(null);
  const planText = plan ?? (t.plan?.v ?? []).join("\n");
  const top = React.useRef<HTMLHeadingElement>(null);
  const area = useGrow(body, step === "write" && !onPaper);
  const last = w.tries.find((x) => x.n === t.n - 1);

  function go(s: Step) {
    setPicked(s);
    haptic("tap");
    const check = s === "check" ? openCheck(t, item.points) : null;
    if (check) w.edit({ check });
    requestAnimationFrame(() => {
      top.current?.focus({ preventScroll: true });
      top.current?.scrollIntoView({ block: "start", behavior: "auto" });
    });
  }
  function improve() {
    if (!w.improve()) return;
    setPlan(null);
    setShowAll(false);
    setShowPlan(false);
    go("write");
  }
  const showFull = () => {
    w.edit({ peek: true });
    if (!done) noteSeen(item);
    setShowAll(true);
  };

  const steps = [
    { id: "plan", label: "Plan" },
    { id: "write", label: "Write" },
    { id: "check", label: "Check", off: !wrote },
    { id: "improve", label: "Improve", off: !done && t.n === 1 },
  ];
  const doneSteps = new Set([...(planText.trim() ? ["plan"] : []), ...(wrote ? ["write"] : []), ...(done ? ["check"] : []), ...(done && t.n > 1 ? ["improve"] : [])]);
  const improving = t.n > 1 && !done;
  const perfect = done && !!item.points.length && t.check!.v.ticks.length >= item.points.length;
  const review = p.reviews.find((r) => r.n === t.n);
  const checks = React.useMemo(() => (body.trim() ? checkPoints(item.points, body) : null), [item.points, body]);
  const heading = (words: string, line: string) => (
    <div className="space-y-1">
      <h2 ref={top} tabIndex={-1} className="scroll-mt-24 type-h3 outline-hidden">
        {words}
      </h2>
      <p className="type-small text-muted-foreground">{line}</p>
    </div>
  );
  const full = (
    <FullAnswer key={done ? "after" : "before"} item={item} sections={p.sections} missed={new Set(done ? item.points.map((_, i) => i).filter((i) => !t.check!.v.ticks.includes(i)) : [])} />
  );

  return (
    <div className="flex min-w-0 flex-col gap-6" aria-busy={!w.ready}>
      <Steps
        steps={steps}
        at={step === "write" && improving ? "improve" : step}
        done={doneSteps}
        onGo={(s) => (s === "improve" ? (done ? improve() : go("write")) : go(s as Step))}
      />

      {step === "plan" ? (
        <section className="flex min-w-0 flex-col gap-4">
          {heading("First, plan it", "Write a few points in a minute, one on each line. Then look at our plan.")}
          <div className={cn("grid min-w-0 gap-6", showPlan && "lg:grid-cols-2")}>
            <div className="min-w-0 space-y-2">
              <label htmlFor="answer-plan" className={labelClass}>
                Your points
              </label>
              <div className={paperFrame}>
              <textarea
                id="answer-plan"
                rows={6}
                style={paperStyle}
                value={planText}
                maxLength={4000}
                onChange={(e) => {
                  setPlan(e.target.value);
                  w.edit({ plan: lines(e.target.value) });
                }}
                className={cn(paperBox, "min-h-[11.25rem]")}
              />
              </div>
            </div>
            {showPlan ? (
              <div className="min-w-0 space-y-2">
                <h3 className={labelClass}>Our plan</h3>
                <ol className={cn(softBox, "space-y-2.5")}>
                  {item.plan.map((x, i) => (
                    <li key={i} className="flex min-w-0 gap-3 type-body">
                      <span aria-hidden className="grid size-6 shrink-0 place-items-center rounded-full bg-foreground text-xs font-bold text-background tabular-nums">
                        {i + 1}
                      </span>
                      <span className="min-w-0 [overflow-wrap:anywhere]">{x}</span>
                    </li>
                  ))}
                </ol>
              </div>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
            <button type="button" className={primaryButton} onClick={() => go("write")}>
              Start writing <ArrowRight aria-hidden />
            </button>
            {item.plan.length && !showPlan ? (
              <button type="button" className={cn(quietButton, "min-h-[3.25rem]")} onClick={() => setShowPlan(true)}>
                Compare with our plan
              </button>
            ) : null}
          </div>
        </section>
      ) : null}

      {step === "write" ? (
        <section className="flex min-w-0 flex-col gap-4">
          {improving ? heading("Now make it better", "Your last try is kept. Add what was missing.") : heading("Now write your answer", "Type it, or write on paper as in the exam and add a photo.")}
          {improving && last?.check ? <Missed item={item} ticks={last.check.v.ticks} /> : planText.trim() ? <Fold title="Your plan"><PlainList items={lines(planText)} /></Fold> : null}
          <Switch
            label="How to answer"
            value={onPaper ? "paper" : "type"}
            options={[
              { id: "type", label: "Type", icon: <Keyboard aria-hidden /> },
              { id: "paper", label: "Photo of paper", icon: <Camera aria-hidden /> },
            ]}
            onChange={(v) => setPaper(v === "paper")}
          />
          {onPaper ? (
            <div className="min-w-0 space-y-3">
              <Photos paths={photos} urls={p.photoUrls} onChange={(v) => w.edit({ photos: v })} />
              <div className="flex min-w-0 items-center justify-between gap-4">
                <Timer minutes={p.minutes} />
                {wrote ? <SaveWord state={w.state} /> : null}
              </div>
            </div>
          ) : (
            <div className={paperFrame}>
              <textarea ref={area} aria-label="Your answer" value={body} maxLength={BODY_MAX} rows={10} style={paperStyle} onChange={(e) => w.edit({ body: e.target.value })} className={cn(paperBox, "max-h-[70vh] min-h-[18.75rem]")} />
              <div className="flex min-h-12 min-w-0 items-center justify-between gap-4 border-t border-[var(--ds-hairline)] pr-4 pl-1 sm:pl-2">
                <Timer minutes={p.minutes} />
                <span className="flex min-w-0 items-center gap-3">
                  <Words text={body} />
                  {wrote ? <SaveWord state={w.state} /> : null}
                </span>
              </div>
            </div>
          )}
          <Kept t={t} />
          <button type="button" className={primaryButton} disabled={!wrote} onClick={() => go("check")}>
            Check my answer <ArrowRight aria-hidden />
          </button>
        </section>
      ) : null}

      {step === "check" && wrote ? (
        <section className="flex min-w-0 flex-col gap-6">
          {done
            ? heading("Your marks", t.peek ? "You opened our full answer before you checked." : perfect ? "You had every point." : "Read what you missed, then improve it.")
            : heading("Now check it", body.trim() ? "We looked for the key words in your answer. You decide the marks." : "Look at your page and tick what you wrote.")}
          <div className="grid min-w-0 gap-6 lg:grid-cols-2 lg:gap-8">
            <div className="min-w-0 lg:order-2">
              <Marking
                item={item}
                t={t}
                edit={w.edit}
                review={review}
                was={last?.check?.v.done ? scoreFor(item, last.check.v.ticks) : null}
                onDone={() => requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }))}
                actions={
                  <>
                    {perfect ? null : (
                      <button type="button" className={primaryButton} onClick={improve}>
                        Improve it <ArrowRight aria-hidden />
                      </button>
                    )}
                    <SendButton t={t} review={review} />
                    <Link href={p.next} className={perfect ? primaryButton : cn(textButton, "justify-center")}>
                      Next question {perfect ? <ArrowRight aria-hidden /> : null}
                    </Link>
                  </>
                }
              />
            </div>
            <div className="min-w-0 space-y-2 lg:sticky lg:top-24 lg:max-h-[calc(100dvh-8rem)] lg:self-start lg:overflow-y-auto">
              <div className="flex min-h-11 min-w-0 items-center justify-between gap-3">
                <h3 className="type-body font-bold">Your answer</h3>
                {!done ? (
                  <button type="button" className={textButton} onClick={() => go("write")}>
                    Change it
                  </button>
                ) : null}
              </div>
              <div className={cn(panel, "space-y-4 p-4 sm:p-5")}>
                {photos.length ? <Photos paths={photos} urls={p.photoUrls} locked /> : null}
                {body.trim() ? <OwnText text={body} checks={checks} /> : null}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {done && step === "check" ? (
        full
      ) : showAll ? (
        full
      ) : (
        <ShowBar onShow={showFull} />
      )}

      {w.tries.length > 1 && step === "check" ? <Before item={item} tries={w.tries.filter((x) => x.n < t.n)} /> : null}
    </div>
  );
}

/** Our full answer, one tap away at any time. */
function ShowBar({ onShow }: { onShow: () => void }) {
  return (
    <div className={cn(panel, "flex items-center justify-between gap-3 py-2 pr-2 pl-4")}>
      <p className="min-w-0 type-body font-semibold">Our full answer</p>
      <button type="button" aria-label="Show our full answer" className={quietButton} onClick={onShow}>
        Show
      </button>
    </div>
  );
}

function PlainList({ items }: { items: readonly string[] }) {
  return (
    <ul className="list-disc space-y-1 pl-5 type-body [overflow-wrap:anywhere]">
      {items.map((x, i) => (
        <li key={i}>{x}</li>
      ))}
    </ul>
  );
}

function Missed({ item, ticks }: { item: WrittenItem; ticks: readonly number[] }) {
  const missed = item.points.filter((_, i) => !ticks.includes(i));
  if (!missed.length) return null;
  return (
    <div className={cn(softBox, "space-y-2")}>
      <h3 className="type-body font-bold">Missing last time</h3>
      <PlainList items={missed} />
    </div>
  );
}

function Words({ text }: { text: string }) {
  const [off, setOff] = React.useState(false);
  const n = wordsIn(text);
  if (!n) return <span />;
  return (
    <button type="button" className="min-h-11 cursor-pointer type-small text-muted-foreground tabular-nums outline-hidden focus-visible:ring-2 focus-visible:ring-ring" onClick={() => setOff(!off)} aria-label={off ? "Show the word count" : `${n} words. Hide the word count`}>
      {off ? "Show words" : `${n} ${n === 1 ? "word" : "words"}`}
    </button>
  );
}

/** A text typed on another device that lost to a newer one: never thrown away. */
function Kept({ t }: { t: WrittenTry }) {
  if (!t.kept.length) return null;
  return (
    <Fold title="Also written on another device">
      <div className="space-y-4">
        {t.kept.map((k, i) => (
          <p key={i} className="type-body whitespace-pre-wrap select-text [overflow-wrap:anywhere]">
            {k.text}
          </p>
        ))}
      </div>
    </Fold>
  );
}

/** The marks, then the point list: what we found, what the student says, and the teacher's marks when they come. */
function Marking({ item, t, edit, review, was = null, onDone, actions }: { item: WrittenItem; t: WrittenTry; edit: (e: { check: SelfCheck }) => WrittenTry; review?: MyReview; /** The marks of the try before. */ was?: number | null; onDone: () => void; /** What to do next, once the marks are saved. */ actions: React.ReactNode }) {
  const text = t.body?.v ?? "";
  const checks = React.useMemo(() => (text.trim() ? checkPoints(item.points, text) : null), [item.points, text]);
  const check = t.check?.v ?? firstCheck(checks, item.points.length);
  const ticks = new Set(check.ticks);
  const change = (list: Set<number>, done: boolean) => {
    const next = [...list].sort((a, b) => a - b);
    return edit({ check: { ticks: next, said: next.filter((i) => checks !== null && checks[i]?.state !== "seen"), total: item.points.length, done } });
  };
  const marked = review?.status === "marked";
  const given = new Set(review?.ticks ?? []);
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className={cn(panel, "flex flex-col gap-4 p-4 sm:p-5")}>
        {marked ? (
          <>
            <Score live got={scoreFor(item, given)} of={outOf(item)} label="From your teacher" />
            {review.comment ? <p className={cn(softBox, "type-body whitespace-pre-wrap [overflow-wrap:anywhere]")}>{review.comment}</p> : null}
            <p className="type-small text-muted-foreground tabular-nums">You gave yourself {num(scoreFor(item, ticks))}</p>
          </>
        ) : (
          <Score live got={scoreFor(item, ticks)} of={outOf(item)} label={item.shape === "points" ? "Any 5 count" : check.done ? "Marked by you" : "Your marks so far"} was={was} />
        )}
        {check.done ? <div className="flex min-w-0 flex-col gap-2">{actions}</div> : null}
      </div>
      {review && !marked ? (
        <p className={cn(softBox, "type-small font-semibold")}>Sent to your teacher. You will get a notice when it is marked.</p>
      ) : null}
      <PointList
        key={marked ? "teacher" : check.done ? "done" : "checking"}
        name="What the marks are for"
        points={item.points}
        marks={item.pointMarks}
        checks={checks}
        ticks={marked ? given : ticks}
        done={check.done || marked}
        locked={marked}
        own={marked ? ticks : null}
        onTick={(i, on) => {
          const n = new Set(ticks);
          if (on) n.add(i);
          else n.delete(i);
          const next = change(n, check.done);
          // Corrected after saving: the history follows the last word.
          if (check.done) noteAnswer("long", historyItem(item.kind, item.id), verdictOf(next));
        }}
      />
      {!check.done ? (
        <button
          type="button"
          className={primaryButton}
          onClick={() => {
            const next = change(ticks, true);
            noteAnswer("long", historyItem(item.kind, item.id), verdictOf(next));
            haptic("success");
            onDone();
          }}
        >
          Save my marks
        </button>
      ) : null}
    </div>
  );
}

function SendButton({ t, review }: { t: WrittenTry; review?: MyReview }) {
  const [state, setState] = React.useState<{ busy?: boolean; sent?: boolean; error?: string }>({});
  if (review?.status === "marked") return null;
  const sent = state.sent || !!review;
  return (
    <>
      <button
        type="button"
        className={cn(quietButton, "min-h-[3.25rem]")}
        disabled={state.busy || state.sent}
        onClick={() => {
          setState({ busy: true });
          sendMyTry(t).then(
            (r) => setState(r.error ? { error: r.error } : { sent: true }),
            () => setState({ error: "It did not go through. Your answer is safe. Try again." }),
          );
        }}
      >
        <Send aria-hidden /> {state.busy ? "Sending" : state.sent ? "Sent to your teacher" : sent ? "Send again" : "Send to my teacher"}
      </button>
      {state.error ? (
        <p role="alert" className="w-full type-small font-semibold text-destructive">
          {state.error}
        </p>
      ) : null}
    </>
  );
}

function FullAnswer({ item, sections, missed }: { item: WrittenItem; sections: SectionView[]; missed: Set<number> }) {
  return (
    <>
      <Section id="full-answer" title="Our full answer">
        <AnswerParts sections={sections} missed={missed} />
      </Section>
      {item.pitfalls.length ? (
        <Section id="mistakes" title="Common mistakes">
          <PlainList items={item.pitfalls} />
        </Section>
      ) : null}
      <AskHere place={{ at: "quiz", page: item.kind === "long" ? "Long answers" : "Short answers", part: item.topicTitle, q: { key: `${item.kind}:${item.id}`, text: item.question } }} />
      {item.study ? (
        <Link href={item.study.href} className={cn(textButton, "self-start")}>
          {item.study.label}
        </Link>
      ) : null}
    </>
  );
}

/** Earlier tries, kept as they were, with their marks. */
function Before({ item, tries }: { item: WrittenItem; tries: readonly WrittenTry[] }) {
  return (
    <Section id="before" title="Your earlier tries">
      {tries.map((x) => (
        <Fold key={x.n} title={`Try ${x.n}${x.check?.v.done ? `: ${num(scoreFor(item, x.check.v.ticks))} of ${outOf(item)}` : ""}`}>
          <p className="type-body whitespace-pre-wrap [overflow-wrap:anywhere]">{x.body?.v || "Written on paper."}</p>
        </Fold>
      ))}
    </Section>
  );
}

const ASK = {
  lines: { say: "Answer in 3 to 5 lines", rows: 5 },
  line: { say: "Answer in one or two lines", rows: 2 },
  points: { say: "Give 5 key points", rows: 1 },
  long: { say: "", rows: 5 },
} as const;

/** A short answer: one screen, about three minutes. Answer, check, next. */
export function ShortDesk(p: DeskProps) {
  const { item } = p;
  useHistoryPrefetch("long");
  const w = useWritten({ owner: p.owner, kind: "short", item: item.id, points: item.points.length, initial: p.tries });
  const t = w.now;
  const body = t.body?.v ?? "";
  const done = !!t.check?.v.done;
  const [open, setOpen] = React.useState(false);
  const [showAll, setShowAll] = React.useState(false);
  const checking = !!body.trim() && (done || open);
  const last = w.tries.find((x) => x.n === t.n - 1);
  const perfect = done && !!item.points.length && scoreFor(item, t.check!.v.ticks) >= outOf(item);
  const checks = React.useMemo(() => (body.trim() ? checkPoints(item.points, body) : null), [item.points, body]);
  const result = React.useRef<HTMLHeadingElement>(null);
  const area = useGrow(body, !checking);
  const five = Array.from({ length: 5 }, (_, i) => body.split("\n")[i] ?? "");

  function check() {
    const check = openCheck(t, item.points);
    if (check) w.edit({ check });
    haptic("tap");
    setOpen(true);
    requestAnimationFrame(() => result.current?.focus());
  }

  return (
    <div className="flex min-w-0 flex-col gap-5" aria-busy={!w.ready}>
      {!checking ? (
        <section className="flex min-w-0 flex-col gap-4">
          <h2 className="type-h3">{ASK[item.shape].say}</h2>
          <div className={paperFrame}>
            {item.shape === "points" ? (
              <ol className="divide-y divide-[var(--ds-hairline)]">
                {five.map((v, i) => (
                  <li key={i} className="flex min-w-0 items-center gap-3 pl-4 focus-within:bg-[var(--ds-tint)]">
                    <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 text-xs font-bold tabular-nums transition-colors duration-[var(--ds-state)]", v.trim() ? "border-foreground bg-primary text-primary-foreground" : "border-[var(--ds-card-line)] text-muted-foreground")}>
                      {i + 1}
                    </span>
                    <input
                      aria-label={`Point ${i + 1}`}
                      value={v}
                      maxLength={300}
                      enterKeyHint="next"
                      onKeyDown={(e) => {
                        if (e.key !== "Enter" || e.nativeEvent.isComposing) return;
                        e.preventDefault();
                        e.currentTarget.closest("li")?.nextElementSibling?.querySelector("input")?.focus();
                      }}
                      onChange={(e) => w.edit({ body: five.map((x, k) => (k === i ? e.target.value.replace(/\n/g, " ") : x)).join("\n") })}
                      className="min-h-14 w-full min-w-0 bg-transparent pr-4 text-base outline-hidden"
                    />
                  </li>
                ))}
              </ol>
            ) : (
              <textarea ref={area} aria-label="Your answer" value={body} maxLength={3000} rows={ASK[item.shape].rows} style={paperStyle} onChange={(e) => w.edit({ body: e.target.value })} className={cn(paperBox, item.shape === "line" ? "min-h-[3.75rem]" : "min-h-[9.375rem]")} />
            )}
            <div className="flex min-h-12 min-w-0 items-center justify-between gap-4 border-t border-[var(--ds-hairline)] pr-4 pl-1 sm:pl-2">
              <Timer minutes={p.minutes} />
              {body.trim() ? <SaveWord state={w.state} /> : null}
            </div>
          </div>
          <Kept t={t} />
          <button type="button" className={primaryButton} disabled={!body.trim()} onClick={check}>
            Check my answer
          </button>
        </section>
      ) : (
        <section className="flex min-w-0 flex-col gap-5">
          <div className="space-y-1">
            <h2 ref={result} tabIndex={-1} className="scroll-mt-24 type-h3 outline-hidden">
              {done ? "Your marks" : "Now check it"}
            </h2>
            <p className="type-small text-muted-foreground">{!done ? "We looked for the key words in your answer. You decide the marks." : t.peek ? "You opened our full answer before you checked." : perfect ? "You had every point." : "Read what you missed, then go on."}</p>
          </div>
          <div className="min-w-0 space-y-2">
            <div className="flex min-h-11 min-w-0 items-center justify-between gap-3">
              <h3 className="type-body font-bold">Your answer</h3>
              {!done ? (
                <button type="button" className={textButton} onClick={() => setOpen(false)}>
                  Change it
                </button>
              ) : null}
            </div>
            <div className={cn(panel, "p-4 sm:p-5")}>
              <OwnText text={body.trim()} checks={checks} />
            </div>
          </div>
          <Marking
            item={item}
            t={t}
            edit={w.edit}
            review={p.reviews.find((r) => r.n === t.n)}
            was={last?.check?.v.done ? scoreFor(item, last.check.v.ticks) : null}
            onDone={() => requestAnimationFrame(() => result.current?.scrollIntoView({ block: "start" }))}
            actions={
              <>
                <Link href={p.next} className={primaryButton}>
                  Next question <ArrowRight aria-hidden />
                </Link>
                {item.shape === "lines" ? <SendButton t={t} review={p.reviews.find((r) => r.n === t.n)} /> : null}
                {perfect ? null : (
                  <button
                    type="button"
                    className={cn(textButton, "justify-center")}
                    onClick={() => {
                      if (w.improve()) {
                        setOpen(false);
                        setShowAll(false);
                      }
                    }}
                  >
                    Improve it
                  </button>
                )}
              </>
            }
          />
        </section>
      )}
      {done || showAll ? (
        <FullAnswer key={done ? "after" : "before"} item={item} sections={p.sections} missed={new Set(done ? item.points.map((_, i) => i).filter((i) => !t.check!.v.ticks.includes(i)) : [])} />
      ) : (
        <ShowBar
          onShow={() => {
            w.edit({ peek: true });
            noteSeen(item);
            setShowAll(true);
          }}
        />
      )}
      {w.tries.length > 1 && done ? <Before item={item} tries={w.tries.filter((x) => x.n < t.n)} /> : null}
    </div>
  );
}
