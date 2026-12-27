import * as React from "react";

import { Bone, Frame, Rows } from "@/components/ds/loading";
import { cn } from "@/lib/utils";

/**
 * Admin loading shapes (round 14). Each admin area's loading.tsx draws its
 * page with these, so the page lands in the same places: the same header as
 * AdminPage (way back, title, quiet line, actions on the right), then the
 * page's own blocks (tabs, numbers, controls, a table that turns into rows on
 * phones). Still shapes that fade in once (the kit's Bone), no pulse.
 * Titles are real words when the address tells them.
 */

/** The admin page while it loads: AdminPage's header and gaps, then the shapes. */
export function AdminShape({
  title,
  lead = false,
  back,
  actions = 0,
  width = "wide",
  children,
}: {
  /** The real title when the address gives it; a bar when not (a person's name). */
  title?: string;
  /** A quiet line under the title. */
  lead?: boolean;
  /** The way back's real label (AdminPage `back.label`). */
  back?: string;
  /** How many action buttons sit on the right of the title. */
  actions?: number;
  width?: "default" | "wide" | "reading";
  children?: React.ReactNode;
}) {
  return (
    <Frame width={width} className="gap-[var(--ds-5)] md:gap-[var(--ds-6)]">
      <div data-admin-v2 data-admin-shape role="status" aria-label="Loading" className="contents">
        <header aria-hidden className="flex min-w-0 flex-col gap-3 md:flex-row md:items-end md:justify-between md:gap-6">
          <div className="min-w-0 space-y-1">
            {back ? (
              <span className="-ml-1 inline-flex min-h-11 items-center gap-1 px-1 type-small font-semibold text-muted-foreground lg:pointer-fine:min-h-8">
                <span>←</span> {back}
              </span>
            ) : null}
            {title ? <p className="type-h2 [overflow-wrap:anywhere] md:type-h1">{title}</p> : <Bone className="my-1 block h-7 w-[min(16rem,80%)] md:h-8" />}
            {lead ? <Bone className="block h-4 w-[min(24rem,90%)]" /> : null}
          </div>
          {actions ? (
            <div className="flex min-w-0 flex-wrap items-center gap-2 md:shrink-0">
              {Array.from({ length: actions }).map((_, i) => (
                <Bone key={i} className="h-11 rounded-md lg:pointer-fine:h-9" style={{ width: `${[8, 9.5, 7][i % 3]}rem` }} />
              ))}
            </div>
          ) : null}
        </header>
        {children}
      </div>
    </Frame>
  );
}

/** A section with its real heading (kit Block). */
export function BlockShape({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div aria-hidden className="flex min-h-11 min-w-0 items-center lg:pointer-fine:min-h-0">
        {title ? <p className="type-h3 [overflow-wrap:anywhere]">{title}</p> : <Bone className="h-5 w-32" />}
      </div>
      {children}
    </div>
  );
}

/** Underlined view tabs (kit ViewTabs) with their real labels; the first is the page's default view. */
export function TabsShape({ labels }: { labels: string[] }) {
  return (
    <div aria-hidden className="min-w-0 border-b border-[var(--ds-hairline)]">
      <div className="-mb-px flex gap-1 overflow-hidden">
        {labels.map((l, i) => (
          <span key={l} className={cn("inline-flex h-11 shrink-0 items-center border-b-2 px-3 type-small font-semibold whitespace-nowrap", i === 0 ? "border-foreground text-foreground" : "border-transparent text-muted-foreground")}>
            {l}
          </span>
        ))}
      </div>
    </div>
  );
}

/** A line of big numbers with their labels (kit Figures). */
export function FiguresShape({ n = 4 }: { n?: number }) {
  return (
    <div aria-hidden className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-10">
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="flex min-w-0 flex-col gap-1.5">
          <Bone className="h-8" style={{ width: `${[3, 2.5, 3.5, 2.75][i % 4]}rem` }} />
          <Bone className="h-3" style={{ width: `${[6, 7.5, 5, 6.5][i % 4]}rem` }} />
        </span>
      ))}
    </div>
  );
}

/** A row of search and filter controls (44px on phones, 36px on desktop). The first is the wide search box when `search`. */
export function ControlsShape({ n = 3, search = false }: { n?: number; search?: boolean }) {
  return (
    <div aria-hidden className="flex min-w-0 flex-wrap gap-2">
      {search ? <Bone className="h-11 w-full rounded-md sm:w-64 lg:pointer-fine:h-9" /> : null}
      {Array.from({ length: n }).map((_, i) => (
        <Bone key={i} className="h-11 rounded-md lg:pointer-fine:h-9" style={{ width: `${[8, 7, 9][i % 3]}rem` }} />
      ))}
    </div>
  );
}

const W = [62, 48, 74, 40, 56, 68, 44, 52];

/** A table on desktop (kit `table`), hairline rows on phones, the same count of rows. */
export function TableShape({ columns = 4, rows = 8 }: { columns?: number; rows?: number }) {
  const cols = Math.max(2, Math.min(8, columns));
  const grid = { gridTemplateColumns: `minmax(0,2fr) repeat(${cols - 1},minmax(0,1fr))` } as React.CSSProperties;
  return (
    <div aria-hidden className="min-w-0">
      <div className="hidden md:block">
        <div className="grid h-9 items-end gap-4 border-b border-[var(--ds-card-line)] pb-2" style={grid}>
          {Array.from({ length: cols }).map((_, c) => (
            <Bone key={c} className="h-3" style={{ width: `${c ? 46 : 28}%` }} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, r) => (
          <div key={r} className="grid min-h-11 items-center gap-4 border-b border-[var(--ds-hairline)] py-2.5" style={grid}>
            {Array.from({ length: cols }).map((_, c) => (
              <Bone key={c} className="h-4" style={{ width: `${W[(r + c) % W.length]}%` }} />
            ))}
          </div>
        ))}
      </div>
      <Rows n={Math.min(rows, 6)} sub className="md:hidden" />
    </div>
  );
}

/** Hairline rows (kit Rows), for lists that are not tables. */
export function RowsShape({ n = 6, sub = true, lead = false }: { n?: number; sub?: boolean; lead?: boolean }) {
  return <Rows n={n} sub={sub} lead={lead} />;
}

/** A day picker (DayControl): back, the day, forward. */
export function DayShape() {
  return (
    <div aria-hidden className="flex min-w-0 items-center gap-2">
      <Bone className="size-11 rounded-md lg:pointer-fine:size-9" />
      <Bone className="h-11 w-44 rounded-md lg:pointer-fine:h-9" />
      <Bone className="size-11 rounded-md lg:pointer-fine:size-9" />
    </div>
  );
}

/** A soft panel the height of a block that is not a list (a chart, a form box). */
export function PanelShape({ className }: { className?: string }) {
  return <Bone className={cn("block h-48 w-full rounded-[var(--ds-radius)]", className)} />;
}
