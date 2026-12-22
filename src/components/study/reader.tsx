"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, ChevronDown, ListOrdered } from "lucide-react";
import type { Card, Level, Mcq } from "@/lib/study/types";
import type { ModuleTestGrade } from "@/lib/study/test-grade";
import { ViewToggle } from "@/components/learn/view-toggle";
import { CardDeck, TestRunner } from "./interactive";
import { openedCheckpoint, type CheckLink } from "@/lib/study/checkpoints";
import { addStudySeconds, emptyState, finishSection, istToday, studyKey, visitSection, type LearnState } from "@/lib/learn/engine";
import { getLearnState, initLearnStore, setLearnState, useLearnState } from "@/lib/learn/store";
import { cn } from "@/lib/utils";
import { SectionMarks } from "./marks";
import s from "./study.module.css";
import { backLinkClass } from "@/components/design-system/back-link";
import { SectionMotif } from "@/components/reactions/graphics";
import { MobileBottomSheet } from "@/components/mobile/mobile-bottom-sheet";
import { useUiV2 } from "@/components/ds/v2";

export type TocItem = { id: string; num: string; title: string; part?: string; isTest: boolean; href: string };

const EMPTY = emptyState();

/**
 * Counts focused study time: only while the tab is visible and the student
 * has scrolled, typed or tapped in the last two minutes. Saved every minute.
 */
function useStudyTimer(moduleId: string) {
  React.useEffect(() => {
    let lastActive = Date.now();
    let pending = 0;
    const mark = () => (lastActive = Date.now());
    const events = ["scroll", "pointerdown", "keydown", "wheel", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, mark, { passive: true }));
    const flush = () => {
      if (!pending) return;
      const s = getLearnState();
      if (s) setLearnState(addStudySeconds(s, moduleId, pending));
      pending = 0;
    };
    const tick = window.setInterval(() => {
      if (document.visibilityState === "visible" && Date.now() - lastActive < 120_000) pending += 15;
      if (pending >= 60) flush();
    }, 15_000);
    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => {
      flush();
      window.clearInterval(tick);
      document.removeEventListener("visibilitychange", onHide);
      events.forEach((e) => window.removeEventListener(e, mark));
    };
  }, [moduleId]);
}

export function Toc({ items, moduleId, current, done, onPick }: { items: TocItem[]; moduleId: string; current: string; done: Record<string, string>; onPick?: () => void }) {
  const v2 = useUiV2();
  return (
    <ol className="space-y-0.5">
      {items.map((t, i) => {
        const isDone = Boolean(done[studyKey(moduleId, t.id)]);
        const here = t.id === current;
        const part = i === 0 || items[i - 1].part !== t.part ? t.part : undefined;
        return (
          <li key={t.id}>
            {part ? <p className={v2 ? "mt-4 mb-1 px-2 type-caption text-muted-foreground" : "mt-3 mb-1 px-2 text-eyebrow text-muted-foreground"}>{part}</p> : null}
            <Link
              href={t.href}
              onClick={onPick}
              // In the phone sheet, open on the section being read.
              ref={here && onPick ? (el) => el?.scrollIntoView({ block: "center" }) : undefined}
              aria-current={here ? "page" : undefined}
              className={cn(
                "flex items-start gap-2 rounded-md px-2 py-1.5 text-sm leading-snug transition-colors pointer-coarse:py-2.5",
                here ? (v2 ? "bg-[var(--ds-tint)] font-bold text-foreground" : "bg-foreground font-semibold text-background") : v2 ? "hover:bg-[var(--ds-tint)]" : "hover:bg-muted",
                v2 && "min-h-11 items-center rounded-lg",
              )}
            >
              <span className={cn("mt-0.5 grid size-4 shrink-0 place-items-center rounded-full", v2 ? (isDone ? "mt-0 bg-primary text-primary-foreground" : "mt-0 border-[1.5px] border-[var(--ds-card-line)]") : cn("border-2", here ? "border-background" : "border-foreground", isDone && !here && "bg-primary"))}>
                {isDone ? <Check className="size-2.5" aria-hidden /> : null}
              </span>
              <span className="min-w-0">
                <span className="font-semibold tabular-nums">{t.isTest ? "Test" : t.num}</span> {t.title}
              </span>
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/** Tablet/desktop or phone, decided in the browser (phone first on the server). */
function useWide(): boolean {
  return React.useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia("(min-width: 768px)");
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia("(min-width: 768px)").matches,
    () => false,
  );
}

/** Smooth scrolling, unless the student asked for less motion. */
function scrollBehavior(): ScrollBehavior {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
  } catch {
    return "auto";
  }
}

/**
 * The part of a section the student was on, kept in this browser so Home's
 * Continue (and coming back to a section) opens on that part, not part 1.
 * A per-device convenience: nothing breaks when storage is blocked.
 *
 * Saved as the part's number and its name, so the place survives when a
 * section is rewritten and its parts move. Places saved before 23 December
 * 2026 are a bare number under the old parts: `oldParts` (lib/study/chunk.ts)
 * says which part holds that text now.
 */
const placeKey = (moduleId: string, sectionId: string) => `vibha-study-place:${moduleId}/${sectionId}`;
const oldPlaceKey = (moduleId: string, sectionId: string) => `vibha-study-part:${moduleId}/${sectionId}`;

/** The part a saved place opens on: its name if a part still has it (the nearest one), else its number. */
export function placeToPart(saved: { n: number; name: string }, names: readonly string[]): number {
  if (names[saved.n] === saved.name) return saved.n;
  let best = -1;
  names.forEach((t, k) => {
    if (t === saved.name && (best < 0 || Math.abs(k - saved.n) < Math.abs(best - saved.n))) best = k;
  });
  return best >= 0 ? best : Math.max(0, Math.min(saved.n, names.length - 1));
}
function readPlace(moduleId: string, sectionId: string, names: readonly string[], oldParts: readonly number[] | undefined): number | null {
  try {
    const raw = window.localStorage.getItem(placeKey(moduleId, sectionId));
    if (raw) {
      const p = JSON.parse(raw) as { n?: unknown; name?: unknown };
      if (Number.isInteger(p.n) && (p.n as number) > 0) return placeToPart({ n: p.n as number, name: String(p.name ?? "") }, names) || null;
    }
    const n = Number(window.localStorage.getItem(oldPlaceKey(moduleId, sectionId)));
    if (!Number.isInteger(n) || n <= 0) return null;
    return (oldParts?.length ? oldParts[Math.min(n, oldParts.length - 1)] : Math.min(n, names.length - 1)) || null;
  } catch {
    return null;
  }
}
function writePlace(moduleId: string, sectionId: string, step: number, name: string) {
  try {
    if (step > 0) window.localStorage.setItem(placeKey(moduleId, sectionId), JSON.stringify({ n: step, name }));
    else window.localStorage.removeItem(placeKey(moduleId, sectionId));
    window.localStorage.removeItem(oldPlaceKey(moduleId, sectionId));
  } catch {
    /* storage blocked: the section simply opens on part 1 next time */
  }
}
const noSubscribe = () => () => {};

/** One part, drawn. The heading fields are those of `Chunk` (lib/study/chunk.ts). */
export type ChunkView = { title: string; tag?: "core" | "extra"; under?: string; quiet?: boolean; node: React.ReactNode };

/**
 * The one heading of a part. A part that carries on under an earlier heading
 * says so in one small line; its own name follows when it has one.
 */
export function PartHeading({ part }: { part: ChunkView }) {
  const v2 = useUiV2();
  // Wide screens stack the parts, so the earlier heading is still in sight.
  const small = v2 ? "type-small text-muted-foreground" : "text-sm font-semibold text-muted-foreground";
  if (part.quiet) return part.under ? <p className={cn("mb-4 md:hidden", small)}>{part.under}, continued</p> : null;
  return (
    <div className="mb-5">
      {part.under ? <p className={cn("mb-1 md:hidden", small)}>{part.under}</p> : null}
      <h2 className={v2 ? "type-h2 [overflow-wrap:anywhere]" : "text-[1.3rem] leading-tight font-bold tracking-tight"}>
        {part.title}
        {part.tag === "extra" ? <span className={cn("ml-3", small)}>Extra</span> : null}
      </h2>
    </div>
  );
}

export type SectionReaderProps = {
  moduleId: string;
  moduleNum: number;
  moduleTitle: string;
  section: { id: string; num: string; title: string; part?: string; tag?: "core" | "extra"; level?: Level; levelCheck?: Level; isTest: boolean; /** Whether the Student / Clinician switch changes anything here (lib/study/views.ts). The switch shows only then. */ views?: boolean };
  toc: TocItem[];
  prevHref?: string;
  next: { href: string; label: string };
  serverState: LearnState | null;
  save: (s: LearnState) => Promise<unknown>;
  chunks: ChunkView[];
  recall: Card[];
  viva: Card[];
  mcq: Mcq[];
  /** This module's checkpoints, to open the one that becomes ready after this section. */
  checks?: CheckLink[];
  /** Where each part counted before 23 December 2026 now sits (SplitSection.oldParts). */
  oldParts?: number[];
  /** Student id: bookmarks and notes are kept per student on this device. */
  owner?: string;
  /** Server action that grades the module test (the certificate counts only its result). */
  gradeTest?: (moduleId: string, picks: Record<string, number>) => Promise<ModuleTestGrade>;
};

/**
 * Everything the reading screen keeps track of: which part is showing, the
 * part saved in this browser, the timer, and what Finish does. One copy, so
 * the old screen and the new design (reader-v2.tsx) can never drift apart.
 */
export function useReading({
  moduleId,
  section,
  toc,
  next,
  serverState,
  save,
  chunks,
  viva,
  checks = [],
  owner = "",
  oldParts,
}: Pick<SectionReaderProps, "moduleId" | "section" | "toc" | "next" | "serverState" | "save" | "chunks" | "viva" | "checks" | "owner" | "oldParts">) {
  initLearnStore(serverState, save, owner || undefined);
  const st = useLearnState(serverState ?? EMPTY);
  const router = useRouter();
  const wide = useWide();
  const [tocOpen, setTocOpen] = React.useState(false);
  const done = Boolean(st.study.done[studyKey(moduleId, section.id)]);
  // step = index of the current part; chunks.length = the "check yourself / finish" screen.
  // Until the student moves, a finished section opens on its end screen and an
  // unfinished one on the part they were last reading in this browser.
  const savedPart = React.useSyncExternalStore(noSubscribe, () => readPlace(moduleId, section.id, chunks.map((c) => c.title), oldParts), () => null);
  const [picked, setPicked] = React.useState<number | null>(null);
  const step = picked ?? (done ? chunks.length : Math.max(0, Math.min(savedPart ?? 0, chunks.length - 1)));
  const partRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const topRef = React.useRef<HTMLDivElement>(null);
  useStudyTimer(moduleId);

  React.useEffect(() => {
    const s = getLearnState();
    if (s) setLearnState(visitSection(s, moduleId, section.id));
  }, [moduleId, section.id]);

  const index = toc.findIndex((t) => t.id === section.id);
  const readCount = toc.filter((t) => !t.isTest && st.study.done[studyKey(moduleId, t.id)]).length;
  const readTotal = toc.filter((t) => !t.isTest).length;
  const atEnd = step >= chunks.length;
  const hasCheck = viva.length > 0;

  // Opened on a saved part (wide screens show every part up to it): bring that part into view.
  const resumedAt = picked === null && !done ? savedPart : null;
  React.useEffect(() => {
    if (resumedAt && wide) partRefs.current[resumedAt]?.scrollIntoView({ block: "start" });
  }, [resumedAt, wide]);

  function go(to: number) {
    setPicked(to);
    if (!section.isTest) writePlace(moduleId, section.id, to < chunks.length ? to : 0, chunks[to]?.title ?? "");
    const behavior = scrollBehavior();
    requestAnimationFrame(() => {
      if (wide && to < chunks.length) partRefs.current[to]?.scrollIntoView({ behavior, block: "start" });
      else topRef.current?.scrollIntoView({ behavior, block: "start" });
    });
  }

  function finish() {
    const s = getLearnState();
    const after = s ? finishSection(s, moduleId, section.id, istToday()) : null;
    if (after) setLearnState(after);
    // A checkpoint that finishing this section has just opened comes first
    // (one already open before, taken or skipped, is not pushed again).
    const ready = s && after ? openedCheckpoint(checks, moduleId, s.study, after.study) : null;
    router.push(ready ? `${ready.href}?then=${encodeURIComponent(next.href)}` : next.href);
  }

  const shownParts = section.isTest ? chunks.map((_, k) => k) : wide ? chunks.map((_, k) => k).filter((k) => k <= Math.min(step, chunks.length - 1) || atEnd) : atEnd ? [] : [step];

  return { st, wide, tocOpen, setTocOpen, done, step, partRefs, topRef, index, readCount, readTotal, atEnd, hasCheck, go, finish, shownParts };
}

/**
 * The reading screen. A section is split into short parts.
 * - Phone: one part at a time, with Back and Next fixed at the bottom, in
 *   thumb reach.
 * - Tablet and desktop: a contents rail beside the text; parts appear one under another as you press Continue, so you
 *   never face the whole section at once but can still scroll back.
 * Self-tests sit behind start cards at the end; the module test is a start
 * screen, then one question at a time.
 */
export function SectionReader({
  moduleId,
  moduleNum,
  moduleTitle,
  section,
  toc,
  prevHref,
  next,
  serverState,
  save,
  chunks,
  recall,
  viva,
  mcq,
  checks = [],
  owner = "",
  gradeTest,
  oldParts,
}: SectionReaderProps) {
  const { st, wide, tocOpen, setTocOpen, done, step, partRefs, topRef, index, readCount, readTotal, atEnd, hasCheck, go, finish, shownParts } = useReading({ moduleId, section, toc, next, serverState, save, chunks, viva, checks, owner, oldParts });
  // Recall questions are not asked straight after reading: they wait for the
  // checkpoint, once the student has moved on (see lib/study/checkpoints.ts).
  void recall;

  const finishButton = (
    <button type="button" onClick={finish} className="btn-sweep flex min-h-14 w-full items-center justify-between gap-3 rounded-md border-2 border-foreground bg-primary px-5 py-3 text-left text-primary-foreground hard-shadow-md">
      <span>
        <span className="block text-eyebrow opacity-80">{done ? "Next" : "Finish this section"}</span>
        <span className="block text-lg font-bold leading-tight">{next.label}</span>
      </span>
      <ArrowRight className="size-6 shrink-0" aria-hidden />
    </button>
  );

  return (
    <div className="mx-auto w-full max-w-6xl md:grid md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-12">
      <aside className="hidden md:block" aria-label="Module contents">
        <div className="sticky top-[calc(var(--top-h)+1rem)] max-h-[calc(100dvh-var(--top-h)-2rem)] overflow-y-auto overscroll-contain rounded-3xl border-2 border-foreground bg-card p-3">
          <Link href={`/study/${moduleId}`} className="flex min-h-10 items-center gap-1.5 rounded-md px-2 py-1.5 text-sm font-semibold hover:bg-muted pointer-coarse:min-h-11">
            <ArrowLeft className="size-4" aria-hidden /> Back to the module
          </Link>
          <p className="px-2 pt-1 text-xs text-muted-foreground">
            {readCount} of {readTotal} sections read
          </p>
          <div className="mt-1">
            <Toc items={toc} moduleId={moduleId} current={section.id} done={st.study.done} />
          </div>
        </div>
      </aside>

      <article className="min-w-0 pb-36 md:pb-0">
        <div ref={topRef} className="scroll-mt-shell" />
        <div className="mb-4 flex items-center justify-between gap-2 md:hidden">
          {/* Phones: the short name, so the contents button keeps its words. */}
          <Link href={`/study/${moduleId}`} aria-label="Back to the module" className={backLinkClass}>
            <ArrowLeft className="size-4" aria-hidden /> Module {moduleNum}
          </Link>
          <button type="button" onClick={() => setTocOpen(true)} aria-haspopup="dialog" className="inline-flex min-h-11 min-w-0 items-center gap-1.5 rounded-md border-2 border-foreground bg-card px-3 py-1.5 text-sm font-semibold">
            <ListOrdered className="size-4 shrink-0" aria-hidden /> <span className="truncate">Section {index + 1} of {toc.length}</span>
            <ChevronDown className="size-4 shrink-0" aria-hidden />
          </button>
        </div>
        {/* Phones: the module's sections in a bottom sheet, in thumb reach. */}
        {!wide ? (
          <MobileBottomSheet open={tocOpen} onOpenChange={setTocOpen} title={`Module ${moduleNum}: ${readCount} of ${readTotal} read`}>
            <Toc items={toc} moduleId={moduleId} current={section.id} done={st.study.done} onPick={() => setTocOpen(false)} />
          </MobileBottomSheet>
        ) : null}

        <header className="relative mb-6 max-w-[68ch]">
          {section.isTest ? null : <SectionMotif className="absolute top-0 right-0 hidden sm:inline-grid" />}
          <p className="line-clamp-1 text-eyebrow text-link sm:line-clamp-none sm:pr-20">
            {moduleTitle}
            {section.part ? ` · ${section.part.replace(/^Part [IVX]+ · /, "")}` : ""}
          </p>
          <h1 className="mt-1.5 break-words text-h1 sm:pr-20">
            {section.isTest ? "" : <span className="mr-2 text-link">{section.num}</span>}
            {section.title}
          </h1>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            {section.tag === "extra" ? <span className="rounded-full border-2 border-foreground px-2 py-0.5 text-[0.7rem] font-semibold uppercase text-foreground">Extra · read once</span> : null}
            {section.tag === "core" ? <span className="rounded-full bg-primary px-2 py-0.5 text-[0.7rem] font-semibold uppercase text-primary-foreground">Core · must know</span> : null}
            {done ? (
              <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                <Check className="size-4" aria-hidden /> Done
              </span>
            ) : null}
          </p>
          {!section.isTest && chunks.length > 1 ? (
            <div className="mt-4 flex items-center gap-3">
              <div className="flex flex-1 gap-1" aria-hidden>
                {chunks.map((_, k) => (
                  <span key={k} className={cn("h-1.5 flex-1 rounded-full", k <= step ? "bg-brand" : "bg-foreground/15")} />
                ))}
              </div>
              <span className="shrink-0 text-xs font-semibold tabular-nums text-muted-foreground">{atEnd ? "All parts read" : `Part ${step + 1} of ${chunks.length}`}</span>
            </div>
          ) : null}
          {/* One toolbar row: explanation style, bookmark, my note. */}
          {!section.isTest ? <SectionMarks key={section.id} owner={owner} moduleId={moduleId} sectionId={section.id} sectionLabel={`${section.num} ${section.title}`} lead={section.views ? <ViewToggle className="flex w-full sm:inline-flex sm:w-auto" /> : undefined} /> : section.views ? <div className="mt-3"><ViewToggle /></div> : null}
        </header>

        {section.levelCheck ? (
          <div className="max-w-[68ch] space-y-6">
            {chunks.map((c, k) => <div key={k}><PartHeading part={c} />{c.node}</div>)}
            <TestRunner items={mcq} moduleId={`${moduleId}@${section.levelCheck}`} historyTool="study-check" label="Check yourself" intro={[]} />
            {finishButton}
          </div>
        ) : (
        <div className="max-w-[68ch] space-y-8">
          {shownParts.map((k) => (
            <div key={k} ref={(el) => { partRefs.current[k] = el; }} className={cn("scroll-mt-shell", k > 0 && wide && !section.isTest && "border-t-2 border-foreground/10 pt-8", s.reveal)}>
              <PartHeading part={chunks[k]} />
              {chunks[k].node}
            </div>
          ))}

          {section.isTest ? <TestRunner items={mcq} moduleId={moduleId} grade={gradeTest} /> : null}

          {/* Desktop: continue to the next part */}
          {wide && !section.isTest && !atEnd ? (
            <button type="button" onClick={() => go(step + 1)} className="group flex w-full items-center justify-between gap-3 rounded-md border-2 border-foreground bg-card px-5 py-4 text-left transition-colors hover:bg-muted">
              <span>
                <span className="block text-eyebrow text-muted-foreground">{step + 1 < chunks.length ? `Continue · part ${step + 2} of ${chunks.length}` : "Continue"}</span>
                <span className="block text-lg font-bold leading-tight">{step + 1 < chunks.length ? chunks[step + 1].title : hasCheck ? "Check yourself" : "Finish the section"}</span>
              </span>
              <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden />
            </button>
          ) : null}

          {/* End of the section: self-check, then finish */}
          {!section.isTest && atEnd ? (
            <div className={cn("space-y-5", s.reveal)}>
              {viva.length ? <CardDeck items={viva} kind="viva" /> : null}
              {!wide ? (
                <button type="button" onClick={() => go(0)} className="inline-flex min-h-11 items-center text-sm font-semibold underline underline-offset-4">
                  Read this section again
                </button>
              ) : null}
              <div className="pt-2">{finishButton}</div>
              {prevHref ? (
                <Link href={prevHref} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
                  <ArrowLeft className="size-4" aria-hidden /> Previous section
                </Link>
              ) : null}
            </div>
          ) : null}

          {section.isTest ? (
            <Link href={`/study/${moduleId}`} className="flex h-12 items-center justify-center gap-2 rounded-md border-2 border-foreground bg-card font-semibold">
              Back to the module <ArrowRight className="size-5" aria-hidden />
            </Link>
          ) : null}
        </div>
        )}

        {/* Phone: Back and Next, fixed at the bottom while reading. Big,
            low and wide so a thumb reaches them; Next is the wide one on the
            right, Back sits clear of it. */}
        {!wide && !section.isTest && !section.levelCheck && !atEnd ? (
          <nav data-chrome className="kb-hide fixed inset-x-0 bottom-0 z-40 border-t-2 border-foreground bg-card px-4 pt-2 md:hidden" style={{ paddingBottom: "max(0.75rem, env(safe-area-inset-bottom))" }} aria-label="Parts of this section">
            <div className="mx-auto flex max-w-xl items-stretch gap-3">
              <button
                type="button"
                onClick={() => go(step - 1)}
                disabled={step === 0}
                aria-label={step === 0 ? "Back (this is the first part)" : `Back to part ${step}`}
                className="inline-flex h-14 shrink-0 items-center gap-1 rounded-md border-2 border-foreground bg-card px-4 font-semibold active:translate-y-px disabled:border-foreground/30 disabled:text-muted-foreground"
              >
                <ArrowLeft className="size-5" aria-hidden /> Back
              </button>
              <button
                type="button"
                onClick={() => go(step + 1)}
                className="inline-flex h-14 min-w-0 flex-1 items-center justify-between gap-2 rounded-md border-2 border-foreground bg-primary px-4 text-left font-bold text-primary-foreground hard-shadow-xs active:translate-y-px active:shadow-none"
              >
                <span className="min-w-0">
                  <span className="block truncate text-base leading-tight">{step + 1 < chunks.length ? "Next" : hasCheck ? "Check yourself" : "Finish"}</span>
                  <span className="block text-caption font-semibold tabular-nums opacity-80">
                    {step + 1 < chunks.length ? `Part ${step + 2}` : "End of this section"}
                  </span>
                </span>
                <ArrowRight className="size-5 shrink-0" aria-hidden />
              </button>
            </div>
          </nav>
        ) : null}
      </article>
    </div>
  );
}
