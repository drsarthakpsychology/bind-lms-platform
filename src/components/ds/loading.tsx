import * as React from "react";
import { ChevronLeft } from "lucide-react";
import { SlowState } from "@/components/design-system/slow-state";
import { cn } from "@/lib/utils";
import { TileBones } from "./tiles";
import { BlocksSwitch } from "./v2";
import s from "./loading.module.css";

/**
 * Loading screens in the new design (route loading.tsx files). Each one is the
 * shape of the screen being opened, so nothing jumps when it lands: the same
 * width, title, rows and reading column. Shapes are soft fills with no
 * borders. The one brand moment is the lime stroke under the title, drawn
 * once and slowly. Nothing loops; after a few seconds a quiet line and the
 * small wait drawing say it is slow, and later offer Try again (SlowState).
 *
 * The fixed kit for every area (round 12): ListLoading, FormLoading,
 * ArticleLoading, ProfileLoading, StatsLoading, TableLoading, BoardLoading,
 * PanelBones, plus the pieces Bone, Rows, Lines, Title, BackRow and Frame to
 * build a shape that none of those fit. Give a shape the real title when the
 * address tells you it, and `still` when it is the second moment of a load
 * (a Suspense fallback inside a page whose skeleton is already on screen).
 */

/** One grey shape. Width and height are Tailwind classes or inline sizes. */
export function Bone({ className, style, round = false }: { className?: string; style?: React.CSSProperties; /** A circle (an icon's place, a ring). */ round?: boolean }) {
  return <span aria-hidden className={cn(s.bone, round && s.round, className)} style={style} />;
}

/** The page title: real words when the screen's title is known, a bar when not. Always with the lime stroke. */
export function Title({ text, lines = 1, className }: { text?: string; lines?: 1 | 2; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      {text ? (
        <p aria-hidden className="type-h1">
          {text}
        </p>
      ) : (
        <div className="flex flex-col gap-2 py-1">
          <Bone className="h-7 w-[min(18rem,80%)] md:h-8" />
          {lines === 2 ? <Bone className="h-7 w-[min(11rem,55%)] md:h-8" /> : null}
        </div>
      )}
      <span aria-hidden className={s.stroke} />
    </div>
  );
}

const WIDTHS = [72, 54, 80, 46, 64, 58, 76, 50];

/** Rows with hairlines between them (the shape of RowList). */
export function Rows({ n = 5, lead = false, sub = false, columns = false, className }: { n?: number; lead?: boolean; sub?: boolean; columns?: boolean; className?: string }) {
  return (
    <ul aria-hidden className={cn("min-w-0 border-t border-[var(--ds-hairline)]", columns && "md:grid md:grid-cols-2 md:gap-x-12 md:border-t-0", className)}>
      {Array.from({ length: n }).map((_, i) => (
        <li key={i} className={cn("flex min-h-14 items-center gap-4 border-b border-[var(--ds-hairline)] py-3", columns && i < 2 && "md:border-t")}>
          {lead ? <Bone className="h-4 w-6 shrink-0" /> : null}
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className="h-4" style={{ width: `${WIDTHS[i % WIDTHS.length]}%` }} />
            {sub ? <Bone className={cn("h-3", s.soft)} style={{ width: `${WIDTHS[(i + 3) % WIDTHS.length] - 20}%` }} /> : null}
          </span>
          <Bone className="h-4 w-4 shrink-0 rounded-full" />
        </li>
      ))}
    </ul>
  );
}

/** Lines of reading text (17/28 on phones, 18/30 from 768px). */
export function Lines({ n = 6, className }: { n?: number; className?: string }) {
  return (
    <div aria-hidden className={cn("flex flex-col gap-[0.8rem] md:gap-[0.85rem]", className)}>
      {Array.from({ length: n }).map((_, i) => (
        <Bone key={i} className="h-[0.95rem]" style={{ width: i === n - 1 ? "58%" : `${[100, 97, 99, 94, 98, 92][i % 6]}%` }} />
      ))}
    </div>
  );
}

/** A small heading over a group (Section). */
export function Heading({ w = "8rem" }: { w?: string }) {
  return <Bone className="h-5" style={{ width: w }} />;
}

/** The Continue block (NextStep): a quiet label, the title, the thin line, the one lime-button shape. */
function Next({ wide = false }: { wide?: boolean }) {
  return (
    <div aria-hidden className="flex min-w-0 flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Bone className="h-3.5 w-28" />
        <Bone className="h-6 w-[min(22rem,85%)]" />
      </div>
      <Bone className="h-1.5 w-full rounded-full" />
      <Bone className={cn("h-[3.25rem] w-full rounded-[var(--ds-radius)]", !wide && "md:w-72")} />
    </div>
  );
}

/** The way back above a title (BackLink): 44px tall, a chevron and the place's name (real words when known). */
export function BackRow({ text }: { text?: string }) {
  return (
    <div aria-hidden data-back-bone className="-ml-2 flex min-h-11 w-fit max-w-full min-w-0 items-center gap-1 px-2">
      {text ? (
        <>
          <ChevronLeft className="size-4 shrink-0 text-muted-foreground" />
          <span className="type-small font-semibold text-muted-foreground [overflow-wrap:anywhere]">{text}</span>
        </>
      ) : (
        <>
          <Bone round className="size-4 shrink-0" />
          <Bone className="h-3.5 w-20" />
        </>
      )}
    </div>
  );
}

/** The top of a screen: the way back (when the page has one), then the title with its stroke. */
function Head({ title, back, lines }: { title?: string; back?: boolean | string; lines?: 1 | 2 }) {
  if (!back) return <Title text={title} lines={lines} />;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <BackRow text={typeof back === "string" ? back : undefined} />
      <Title text={title} lines={lines} />
    </div>
  );
}

export type LoadingWidth = "reading" | "default" | "wide";

/**
 * The frame every loading screen shares: aria-busy, the slow line, page width.
 * `still` draws the shapes at once with no fade (the second moment of a load).
 */
export function Frame({ width = "default", still = false, className, children }: { width?: LoadingWidth; still?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div aria-busy="true" data-loading-shape className={cn("mx-auto flex w-full min-w-0 flex-col gap-[var(--ds-section)] px-1 sm:px-0", width === "reading" ? "max-w-[44rem]" : width === "wide" ? "max-w-7xl" : "max-w-5xl", still && s.still, className)}>
      <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
      {children}
    </div>
  );
}

/* ------------------------------------------------------------- screens */

/** Thin cards in a grid (the shape of the games and the main practice tools). */
function Cards({ n = 6 }: { n?: number }) {
  return (
    <div aria-hidden className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: n }).map((_, i) => (
        <div key={i} className="flex min-h-[4.5rem] min-w-0 items-center gap-4 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
          <Bone className="size-11 shrink-0 rounded-lg" />
          <span className="flex min-w-0 flex-1 flex-col gap-2">
            <Bone className="h-4" style={{ width: `${WIDTHS[i % WIDTHS.length] - 10}%` }} />
            <Bone className={cn("h-3", s.soft)} style={{ width: `${WIDTHS[(i + 2) % WIDTHS.length]}%` }} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** A hub or list (Learn, Practise, Prep): the title, then groups of rows. `cards` draws that many leading groups as thin cards (Games, Practice). */
export function HubLoading({ title, groups = 2, cards = 0 }: { title?: string; groups?: number; cards?: number }) {
  return (
    <Frame>
      <Title text={title} />
      {Array.from({ length: groups }).map((_, g) => (
        <div key={g} className="flex min-w-0 flex-col gap-3">
          <Heading w={g ? "6rem" : "9rem"} />
          {g < cards ? <Cards n={g ? 3 : 6} /> : <Rows n={g ? 3 : 4} />}
        </div>
      ))}
    </Frame>
  );
}

/**
 * Home: the greeting line, the Continue card on its wash, then Today and Up
 * next as rows (a side column from 768px). The same shape as HomeV2, so the
 * page lands in place. `still` draws it at once with no fade: for the second
 * moment, when the page's own data is still coming and this shape is already
 * on screen.
 */
export function HomeLoading({ still = false }: { still?: boolean }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      aria-busy="true"
      data-area="home"
      className={cn("mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-6 px-1 sm:px-0 md:gap-[var(--ds-section)]", still && s.still)}
    >
      <div aria-hidden className="flex h-5 items-center">
        <Bone className="h-3.5 w-44" />
      </div>
      <div className="grid min-w-0 gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-12">
        <div aria-hidden className={cn("flex min-w-0 flex-col gap-4 rounded-[1.25rem] bg-[var(--area-wash)] p-[var(--ds-5)]", s.panel)}>
          <div className="flex flex-col gap-2">
            <span className="flex h-4 items-center">
              <Bone className="h-3 w-36" />
            </span>
            {[92, 64].map((w) => (
              <span key={w} className="flex h-[2.125rem] items-center md:h-[3.25rem]">
                <Bone className="h-6 md:h-9" style={{ width: `${w}%` }} />
              </span>
            ))}
            <span className="flex h-[1.5625rem] items-center md:h-[1.6875rem]">
              <Bone className={cn("h-4 w-40", s.soft)} />
            </span>
          </div>
          <Bone className="h-1.5 w-full rounded-full" />
          <Bone className="h-[3.25rem] w-full rounded-[var(--ds-radius)] md:w-60" />
        </div>
        <div aria-hidden className="flex min-w-0 flex-col gap-6">
          <div className="flex min-w-0 flex-col gap-3">
            <Heading w="4rem" />
            <div className="flex min-h-14 items-center gap-3 border-y border-[var(--ds-hairline)]">
              <Bone round className="size-7 shrink-0" />
              <span className="flex min-w-0 flex-1 flex-col gap-2">
                <Bone className="h-4 w-[70%]" />
                <Bone className={cn("h-3 w-[55%]", s.soft)} />
              </span>
              <Bone className="h-4 w-4 shrink-0 rounded-full" />
            </div>
          </div>
          <div className="flex min-w-0 flex-col gap-3">
            <Heading w="5rem" />
            <ul className="min-w-0 border-t border-[var(--ds-hairline)]">
              {[0, 1, 2].map((i) => (
                <li key={i} className="flex min-h-14 items-center gap-4 border-b border-[var(--ds-hairline)] py-2">
                  <Bone round className="size-9 shrink-0" />
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    <Bone className="h-4" style={{ width: `${WIDTHS[i] - 6}%` }} />
                    <Bone className={cn("h-3", s.soft)} style={{ width: `${WIDTHS[i + 3] - 14}%` }} />
                  </span>
                  <Bone className="h-4 w-4 shrink-0 rounded-full" />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
    </div>
  );
}

/** A game or practice tool (GameFrame): the Back row and the name, then the start screen's line and choices. */
export function GameLoading() {
  return (
    <div aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-4xl flex-col gap-4">
      <div aria-hidden className="flex min-h-11 min-w-0 items-center gap-2">
        <span className="-ml-2.5 grid size-11 shrink-0 place-items-center">
          <Bone round className="size-5" />
        </span>
        <Bone className="h-5 w-[min(13rem,60%)]" />
      </div>
      <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
      <div aria-hidden className="flex min-w-0 flex-col gap-4">
        <Bone className={cn("h-3.5 w-24", s.soft)} />
        <div className="flex flex-col gap-2.5">
          <Bone className="h-5 w-full" />
          <Bone className="h-5 w-[62%]" />
        </div>
        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex min-h-14 items-center rounded-[var(--ds-radius)] bg-[var(--ds-tint)] px-4">
              <Bone className="h-4" style={{ width: `${WIDTHS[i] - 8}%` }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * A list inside the game frame (the Testing Lab, the case library): the same
 * one-line head as GameFrame (the back arrow and the name), then rows. Same
 * width as the frame's reading size, so the rows land where they were drawn.
 */
export function GameListLoading({ title, rows = 6, sub = true, still = false }: { title?: string; rows?: number; sub?: boolean; still?: boolean }) {
  return (
    <div aria-busy="true" data-loading-shape className={cn("mx-auto flex w-full min-w-0 max-w-3xl flex-col gap-4", still && s.still)}>
      <div aria-hidden className="flex min-h-11 min-w-0 items-center gap-2">
        <span className="-ml-2.5 grid size-11 shrink-0 place-items-center">
          <Bone round className="size-5" />
        </span>
        {title ? <p className="min-w-0 flex-1 type-h3 [overflow-wrap:anywhere]">{title}</p> : <Bone className="h-5 w-[min(13rem,60%)]" />}
      </div>
      <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
      <Rows n={rows} sub={sub} lead />
    </div>
  );
}

/** /study: the Continue block, then the modules as numbered rows on shelves (two columns from 768px). */
export function StudyHomeLoading() {
  return (
    <Frame>
      <Title text="Study" />
      <Next />
      {[0, 1].map((k) => (
        <div key={k} className="flex min-w-0 flex-col gap-3">
          <Heading w={k ? "7rem" : "10rem"} />
          <Rows n={k ? 4 : 6} lead columns />
        </div>
      ))}
    </Frame>
  );
}

/** /study/[module]: the way back, the title, Next, the four steps, then the sections as rows. */
export function ModuleLoading() {
  return (
    <Frame width="reading" className="!gap-8 md:!gap-10">
      <div className="flex min-w-0 flex-col gap-2">
        <Bone className="h-4 w-16" />
        <Bone className="h-3.5 w-20" />
        <Title lines={2} />
        <Bone className={cn("h-4 w-[90%]", s.soft)} />
      </div>
      <Next />
      <div aria-hidden className="flex h-12 items-center gap-5 border-b border-[var(--ds-hairline)]">
        {[10, 11, 12, 8].map((w, i) => (
          <Bone key={i} className="h-4" style={{ width: `${w * 0.3}rem` }} />
        ))}
      </div>
      <div className="flex min-w-0 flex-col gap-3">
        <Heading w="9rem" />
        <Rows n={7} lead />
      </div>
    </Frame>
  );
}

/** /study/[module]/[section]: the section list rail on desktop, the title, the toolbar, reading text. */
export function ReaderLoading() {
  return (
    <div aria-busy="true" className="mx-auto w-full min-w-0 max-w-6xl px-1 sm:px-0 md:grid md:grid-cols-[13rem_minmax(0,1fr)] md:gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
      <aside aria-hidden className="hidden flex-col gap-3 md:flex">
        <Bone className="h-4 w-24" />
        <Bone className={cn("h-3.5 w-20", s.soft)} />
        <div className="mt-2 flex flex-col gap-4">
          {Array.from({ length: 9 }).map((_, i) => (
            <Bone key={i} className="h-3.5" style={{ width: `${WIDTHS[i % WIDTHS.length] + 10}%` }} />
          ))}
        </div>
      </aside>
      <div className="flex min-w-0 flex-col">
        <SlowState className="mb-4 rounded-none border-0 bg-transparent px-0 py-0" />
        <div aria-hidden className="mb-2 flex items-center justify-between md:hidden">
          <Bone className="h-4 w-20" />
          <Bone className="h-4 w-24" />
        </div>
        <div className="mb-8 flex max-w-[68ch] min-w-0 flex-col gap-3">
          <Bone className={cn("h-3.5 w-40", s.soft)} />
          <Title lines={2} />
          <div aria-hidden className="flex items-center gap-1">
            {[0, 1, 2, 3].map((k) => (
              <Bone key={k} className="h-1 flex-1 rounded-full" />
            ))}
          </div>
          <div aria-hidden className="flex items-center gap-2">
            <Bone className="h-11 flex-1 rounded-lg sm:w-56 sm:flex-none" />
            <Bone className="h-11 w-11 rounded-lg sm:w-28" />
            <Bone className="h-11 w-11 rounded-lg sm:w-28" />
          </div>
        </div>
        <div className="flex max-w-[68ch] flex-col gap-8">
          <Lines n={5} />
          <Bone className="h-5 w-48" />
          <Lines n={6} />
        </div>
      </div>
    </div>
  );
}

/** One question at a time (checkpoints, module tests, smart practice): progress, the question, options as rows. */
export function QuestionLoading({ title }: { title?: string }) {
  return (
    <Frame width="reading">
      <div className="flex min-w-0 flex-col gap-4">
        <div aria-hidden className="flex items-center justify-between">
          <Bone className="h-4 w-20" />
          <Bone className="h-4 w-12" />
        </div>
        {title ? <Title text={title} /> : null}
        <Bone className="h-1.5 w-full rounded-full" />
      </div>
      <div aria-hidden className="flex flex-col gap-2.5">
        <Bone className="h-5 w-full" />
        <Bone className="h-5 w-[86%]" />
        <Bone className="h-5 w-[48%]" />
      </div>
      <Rows n={4} />
      <Bone className="h-[3.25rem] w-full rounded-[var(--ds-radius)] md:w-72" />
    </Frame>
  );
}

/** /study/notes: the way back, the title, the summaries grouped as rows. */
export function NotesLoading() {
  return (
    <Frame width="reading">
      <div className="flex min-w-0 flex-col gap-1">
        <Bone className="h-4 w-14" />
        <Title text="One-page summaries" />
      </div>
      {[0, 1].map((k) => (
        <div key={k} className="flex min-w-0 flex-col gap-3">
          <Heading w={k ? "12rem" : "14rem"} />
          <Rows n={k ? 3 : 4} sub />
        </div>
      ))}
    </Frame>
  );
}

/** /study/notes/[id]: an editorial summary page. */
export function NoteLoading() {
  return (
    <Frame width="reading">
      <div className="flex min-w-0 flex-col gap-2">
        <Bone className="h-4 w-20" />
        <Title />
        <Bone className={cn("h-4 w-[75%]", s.soft)} />
        <Bone className="mt-2 h-11 w-[min(16rem,100%)] rounded-lg" />
      </div>
      <div aria-hidden className="flex flex-col gap-3 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4 sm:p-5">
        <Bone className="h-3 w-20" />
        <Lines n={3} />
      </div>
      {[0, 1].map((k) => (
        <div key={k} className="flex min-w-0 flex-col gap-4">
          <Heading w={k ? "8rem" : "11rem"} />
          <Lines n={k ? 3 : 4} />
        </div>
      ))}
    </Frame>
  );
}

/** A lecture: the video edge to edge on phones, the title, the tabs, the about text; the lecture list on wide screens. */
export function LectureLoading() {
  return (
    <div aria-busy="true" className="mx-auto grid w-full min-w-0 grid-cols-[minmax(0,1fr)] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_23rem]">
      <div className="flex min-w-0 flex-col gap-4">
        <div aria-hidden className={s.screen} />
        <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
        <Bone className="h-4 w-40" />
        <div className="flex min-w-0 flex-col gap-2">
          <Bone className={cn("h-3.5 w-24", s.soft)} />
          <Title lines={2} />
        </div>
        <div aria-hidden className="flex h-12 items-center gap-6 border-b border-[var(--ds-hairline)]">
          <Bone className="h-4 w-14" />
          <Bone className="h-4 w-20" />
          <Bone className="h-4 w-24" />
        </div>
        <Lines n={4} className="mt-2" />
      </div>
      <aside aria-hidden className="hidden flex-col gap-3 lg:flex">
        <Heading w="7rem" />
        <Rows n={6} lead />
      </aside>
    </div>
  );
}

/** A course: the title, Continue, then the lectures by week as rows. */
export function CourseLoading() {
  return (
    <Frame>
      <div className="flex min-w-0 flex-col gap-2">
        <Bone className="h-4 w-20" />
        <Title lines={2} />
      </div>
      <div className="grid min-w-0 gap-[var(--ds-section)] lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
        <div className="order-2 flex min-w-0 flex-col gap-8 lg:order-1">
          {[0, 1].map((k) => (
            <div key={k} className="flex min-w-0 flex-col gap-3">
              <Heading w="5rem" />
              <Rows n={3} lead sub />
            </div>
          ))}
        </div>
        <div className="order-1 lg:order-2">
          <Next wide />
        </div>
      </div>
    </Frame>
  );
}

/* ------------------------------------------------------- round 12 kit */

/**
 * A list screen (Leave history, Notifications, Doubts, Saved, most of Me and
 * Clinic): the way back, the title, then rows with hairlines. Same width, row
 * height and first rows as a PageFrame with a RowList.
 */
export function ListLoading({
  title,
  back,
  rows = 6,
  sub = false,
  lead = false,
  width = "default",
  still = false,
}: {
  title?: string;
  /** A Back row above the title; a string is the place's real name. */
  back?: boolean | string;
  rows?: number;
  /** A quiet second line in each row (Row's meta). */
  sub?: boolean;
  /** A small mark at the start of each row (an icon or a number). */
  lead?: boolean;
  width?: LoadingWidth;
  still?: boolean;
}) {
  return (
    <Frame width={width} still={still}>
      <Head title={title} back={back} />
      <Rows n={rows} sub={sub} lead={lead} />
    </Frame>
  );
}

/** A form (leave request, settings, profile edit): labels over 48px fields, then the one lime button. */
export function FormLoading({ title, back, fields = 4, width = "reading", still = false }: { title?: string; back?: boolean | string; fields?: number; width?: LoadingWidth; still?: boolean }) {
  return (
    <Frame width={width} still={still}>
      <Head title={title} back={back} />
      <div aria-hidden className="flex min-w-0 flex-col gap-5">
        {Array.from({ length: fields }).map((_, i) => (
          <div key={i} className="flex min-w-0 flex-col gap-2">
            <Bone className="h-4" style={{ width: `${[6, 8, 5, 7][i % 4]}rem` }} />
            <Bone className="h-12 w-full rounded-[var(--ds-radius)]" />
          </div>
        ))}
      </div>
      <Bone className="h-[3.25rem] w-full rounded-[var(--ds-radius)] md:w-72" />
    </Frame>
  );
}

/** One piece to read (a notification, a doubt, a reference article): the way back, the title, a quiet line, then text. */
export function ArticleLoading({ title, back, still = false }: { title?: string; back?: boolean | string; still?: boolean }) {
  return (
    <Frame width="reading" still={still}>
      <div className="flex min-w-0 flex-col gap-2">
        <Head title={title} back={back} lines={2} />
        <Bone className={cn("h-4 w-[min(14rem,60%)]", s.soft)} />
      </div>
      <div className="flex min-w-0 flex-col gap-8">
        <Lines n={5} />
        <Heading w="10rem" />
        <Lines n={6} />
      </div>
    </Frame>
  );
}

/** Me: the round letter with the name and email on the soft band, then the groups and the side column (from a 48rem container). */
export function ProfileLoading({ still = false }: { still?: boolean }) {
  return (
    <Frame still={still}>
      <div aria-hidden className="ds-band flex min-w-0 items-center gap-4">
        <Bone round className="size-14 shrink-0" />
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <Bone className="h-7 w-[min(14rem,70%)]" />
          <Bone className={cn("h-4 w-[min(16rem,80%)]", s.soft)} />
          <Bone className={cn("h-3 w-24", s.soft)} />
        </span>
      </div>
      <div className="@container min-w-0">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-section)] @3xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] @3xl:gap-x-12">
          <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
            <BlocksSwitch next={<TileBones sizes={[1, 1]} />} old={null} />
            {[4, 3].map((n, k) => (
              <div key={k} className="flex min-w-0 flex-col gap-3">
                <Heading w={k ? "6rem" : "8rem"} />
                <Rows n={n} lead />
              </div>
            ))}
          </div>
          <div className="flex min-w-0 flex-col gap-[var(--ds-section)]">
            {[1, 2, 2].map((n, k) => (
              <div key={k} className="flex min-w-0 flex-col gap-3">
                <Heading w={["7rem", "5rem", "6rem"][k]} />
                <Rows n={n} lead />
              </div>
            ))}
          </div>
        </div>
      </div>
    </Frame>
  );
}

/** Numbers first (Progress, Passport, a mock test result): the title, a quiet row of big numbers, then rows. */
export function StatsLoading({ title, back, numbers = 3, rows = 4, still = false }: { title?: string; back?: boolean | string; numbers?: number; rows?: number; still?: boolean }) {
  return (
    <Frame still={still}>
      <Head title={title} back={back} />
      <div aria-hidden className="flex min-w-0 flex-wrap gap-x-10 gap-y-5">
        {Array.from({ length: numbers }).map((_, i) => (
          <span key={i} className="flex min-w-0 flex-col gap-2">
            <Bone className="h-9 md:h-10" style={{ width: `${[4.5, 3.5, 5][i % 3]}rem` }} />
            <Bone className={cn("h-3", s.soft)} style={{ width: `${[5, 6, 4][i % 3]}rem` }} />
          </span>
        ))}
      </div>
      {rows ? (
        <div className="flex min-w-0 flex-col gap-3">
          <Heading w="7rem" />
          <Rows n={rows} sub />
        </div>
      ) : null}
    </Frame>
  );
}

/** A table (admin lists): the title, a row of filter chips, the header, then rows. Phones keep the first two columns. */
export function TableLoading({ title, columns = 4, rows = 8, filters = 0, still = false }: { title?: string; columns?: number; rows?: number; filters?: number; still?: boolean }) {
  const cols = Math.max(2, Math.min(8, columns));
  const cell = (c: number) => cn(c >= 2 && "hidden md:block");
  const grid = { ["--table-cols" as string]: `minmax(0,2fr) repeat(${cols - 1},minmax(0,1fr))` } as React.CSSProperties;
  const gridClass = "grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,1fr)] items-center gap-4 md:grid-cols-[var(--table-cols)]";
  return (
    <Frame width="wide" still={still}>
      <Title text={title} />
      {filters ? (
        <div aria-hidden className="flex min-w-0 flex-wrap gap-2">
          {Array.from({ length: filters }).map((_, i) => (
            <Bone key={i} round className="h-9" style={{ width: `${[5, 6.5, 4.5, 6][i % 4]}rem` }} />
          ))}
        </div>
      ) : null}
      <div aria-hidden className="min-w-0">
        <div className={cn(gridClass, "h-10 border-b border-[var(--ds-hairline)]")} style={grid}>
          {Array.from({ length: cols }).map((_, c) => (
            <Bone key={c} className={cn("h-3", s.soft, cell(c))} style={{ width: `${c ? 50 : 30}%` }} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className={cn(gridClass, "min-h-14 border-b border-[var(--ds-hairline)] py-3")} style={grid}>
            {Array.from({ length: cols }).map((_, c) => (
              <Bone key={c} className={cn("h-4", cell(c))} style={{ width: `${c ? WIDTHS[(r + c) % WIDTHS.length] : WIDTHS[r % WIDTHS.length]}%` }} />
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/** A board (columns of cards side by side: an admin pipeline). One column under another on phones. */
export function BoardLoading({ title, columns = 3, still = false }: { title?: string; columns?: number; still?: boolean }) {
  const cols = Math.max(1, Math.min(6, columns));
  return (
    <Frame width="wide" still={still}>
      <Title text={title} />
      <div aria-hidden className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))] md:gap-4" style={{ ["--cols" as string]: cols } as React.CSSProperties}>
        {Array.from({ length: cols }).map((_, c) => (
          <div key={c} className="flex min-w-0 flex-col gap-3">
            <span className="flex items-center justify-between gap-3">
              <Heading w={`${[6, 7, 5, 8][c % 4]}rem`} />
              <Bone className="h-4 w-6" />
            </span>
            {Array.from({ length: c === 0 ? 3 : 2 }).map((_, i) => (
              <div key={i} className="flex min-h-20 min-w-0 flex-col justify-center gap-2 rounded-[var(--ds-radius)] bg-[var(--ds-tint)] p-4">
                <Bone className="h-4" style={{ width: `${WIDTHS[(c + i) % WIDTHS.length]}%` }} />
                <Bone className={cn("h-3", s.soft)} style={{ width: `${WIDTHS[(c + i + 3) % WIDTHS.length] - 16}%` }} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Frame>
  );
}

/**
 * A wait inside a page (a panel fetching, a list of doses, a side column):
 * text lines or rows in the panel's own shape, never the word "Loading".
 * Rows win when both are given. Screen readers hear "Loading" once.
 */
export function PanelBones({ lines = 3, rows, label = "Loading", still = false, className }: { lines?: number; rows?: number; label?: string; still?: boolean; className?: string }) {
  return (
    <div role="status" aria-label={label} aria-busy="true" data-panel-bones className={cn("min-w-0", still && s.still, className)}>
      {rows ? <Rows n={rows} /> : <Lines n={lines} />}
    </div>
  );
}

/**
 * The body of a page while its slow part streams in under a title that is
 * already on screen (a Suspense fallback inside a PageFrame). The route's
 * skeleton has already faded in, so these shapes are simply there (still):
 * nothing fades twice. The slow line still comes after a few seconds.
 */
export function StreamBones({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div aria-busy="true" data-stream-bones className={cn("flex min-w-0 flex-col gap-[var(--ds-section)]", s.still, className)}>
      <SlowState className="rounded-none border-0 bg-transparent px-0 py-0" />
      {children}
    </div>
  );
}
