import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * Design system v2: the motion parts (docs/design/DESIGN_SYSTEM_2026_11.md,
 * section 14). Everything here is CSS or the browser's own View Transitions,
 * so it stays smooth while a new page loads, and it all switches to a plain
 * swap (or a short fade) with reduced motion. The classes live in
 * src/app/globals.css, "DS MOTION".
 *
 *   PageMotion   the page change: old page fades out, new one rises in;
 *                a Back link slides the other way. Also the skeleton to
 *                content hand-over, since loading.tsx is a Suspense fallback.
 *   CountUp      a number that counts up once when it first appears
 *   SuccessMark  a lime tick that draws itself (a "done" moment)
 *
 * Server-safe: no hooks, no client code.
 */

type VTProps = {
  children: React.ReactNode;
  enter?: string | Record<string, string>;
  exit?: string | Record<string, string>;
  default?: string;
};

/**
 * React's <ViewTransition> (in the React that Next ships). It is missing from
 * the plain React package the unit tests use; there the page simply renders.
 */
const ViewTransition = (React as unknown as { ViewTransition?: React.ComponentType<VTProps> }).ViewTransition;

/** True where the page change is done by View Transitions (so the CSS fade on `.ds-page` is not needed). */
export const HAS_VIEW_TRANSITION = Boolean(ViewTransition);

/** Link types for the direction of a page change (`<Link transitionTypes>`). */
export const NAV_FORWARD = ["nav-forward"];
export const NAV_BACK = ["nav-back"];

const PAGE_ENTER = { "nav-forward": "ds-vt-fwd-in", "nav-back": "ds-vt-back-in", default: "ds-vt-in" };
const PAGE_EXIT = { "nav-forward": "ds-vt-fwd-out", "nav-back": "ds-vt-back-out", default: "ds-vt-out" };

/**
 * Wrap a page's content (PageFrame does it for you). On a page change the old
 * page fades out in 120ms and the new one rises 6px and fades in (220ms).
 * Updates inside the same page (filters, saves, refresh) do not animate.
 */
export function PageMotion({ children }: { children: React.ReactNode }) {
  if (!ViewTransition) return <>{children}</>;
  return (
    <ViewTransition enter={PAGE_ENTER} exit={PAGE_EXIT} default="none">
      {children}
    </ViewTransition>
  );
}

/** Wrap a loading skeleton: it fades away as the real page rises in. */
export function SkeletonMotion({ children }: { children: React.ReactNode }) {
  if (!ViewTransition) return <>{children}</>;
  return (
    <ViewTransition enter="ds-vt-in" exit="ds-vt-skel-out" default="none">
      {children}
    </ViewTransition>
  );
}

/* ------------------------------------------------------------------ */
/* CountUp                                                             */
/* ------------------------------------------------------------------ */

/** Whole numbers up to 9999, alone or followed by "%". Anything else is shown as it is. */
function countable(value: React.ReactNode, lead = false): { n: number; digits: number; suffix: string } | null {
  if (typeof value === "number") {
    if (!Number.isInteger(value) || value <= 0 || value > 9999) return null;
    return { n: value, digits: String(value).length, suffix: "" };
  }
  if (typeof value === "string") {
    // Tiles: the number a date or a score starts with ("5 Jan", "2/8") counts, the rest stays put.
    const head = lead ? /^([1-9]\d{0,3})(\D.*)$/.exec(value) : null;
    if (head) return { n: Number(head[1]), digits: head[1].length, suffix: head[2] };
    const m = /^(\d{1,4})(%?)$/.exec(value);
    if (!m || Number(m[1]) === 0 || m[1].startsWith("0")) return null;
    return { n: Number(m[1]), digits: m[1].length, suffix: m[2] };
  }
  return null;
}

/**
 * A number that counts up from 0 once, when it first paints (700ms, fast at
 * the start). Pure CSS: the digits are a counter animated through a typed
 * custom property, so nothing re-renders and nothing waits for JavaScript.
 * The real number holds the width from the first frame (no shift) and is what
 * screen readers read; with reduced motion it is simply the number.
 */
export function CountUp({ value, lead = false, className }: { value: React.ReactNode; /** Also count the number a text starts with ("5 Jan", "2/8"). */ lead?: boolean; className?: string }) {
  const c = countable(value, lead);
  if (!c) return <>{value}</>;
  // The real digits stay in the page (read aloud, copied, and holding the exact
  // width) but are see-through; the counting digits are drawn over them.
  return (
    <span className={cn("ds-count-wrap", className)}>
      <span data-ds-count className="ds-count" style={{ ["--ds-to" as string]: c.n }}>
        <span className="ds-count-real">{c.n}</span>
      </span>
      {/* inline-flex drops a leading space: keep it. */}
      <span className="whitespace-pre">{c.suffix}</span>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* SuccessMark                                                         */
/* ------------------------------------------------------------------ */

/** A lime disc whose tick draws itself in (the "done" moment). Decorative. */
export function SuccessMark({ className, size = 40 }: { className?: string; size?: number }) {
  return (
    <span aria-hidden className={cn("ds-success-mark", className)} style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" width="60%" height="60%">
        <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
      </svg>
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Signature moments                                                   */
/* ------------------------------------------------------------------ */

/**
 * The shared signature moments (globals.css, "SIGNATURE MOMENTS";
 * docs/design/MOTION_2026_11.md). A surface picks one for its own small
 * moment and tunes it with the knobs, so screens feel related, not identical.
 */
export const MOMENT = {
  /** Something new arrives: an explanation, a result, the next card. */
  reveal: "ds-reveal",
  /** A card or a verdict drops into place and comes to rest. */
  settle: "ds-settle",
  /** A mark hits the page: passed, solved, filed. One per result. */
  stamp: "ds-stamp",
  /** A card turns over. */
  flip: "ds-flip",
  /** Right: the chosen answer swells and springs home. */
  pop: "ds-pop",
  /** Not quite: a short sideways shake. Words must also say what was wrong. */
  nudge: "ds-nudge",
  /** One soft ring leaves a thing that just turned right (needs a positioned element). */
  ring: "relative ds-ring",
} as const;

export type MomentKind = keyof typeof MOMENT;

/** The knobs of a moment as inline style: its place in a group, an extra wait, and the stamp's tilt. */
export function momentStyle({ i, delayMs, tiltDeg, fromY }: { i?: number; delayMs?: number; tiltDeg?: number; fromY?: number } = {}): React.CSSProperties {
  const style: Record<string, string | number> = {};
  if (i !== undefined) style["--ds-i"] = Math.max(0, Math.min(8, Math.round(i)));
  if (delayMs !== undefined) style["--ds-moment-delay"] = `${Math.max(0, Math.round(delayMs))}ms`;
  if (tiltDeg !== undefined) style["--ds-stamp-tilt"] = `${tiltDeg}deg`;
  if (fromY !== undefined) style["--ds-from-y"] = `${fromY}px`;
  return style as React.CSSProperties;
}

/**
 * Wraps content in one signature moment. Change `k` (for example the question
 * number) to play it again for new content. Decoration only: the content is
 * in the page from the first frame with motion on or off.
 */
export function Moment({
  kind,
  i,
  delayMs,
  tiltDeg,
  fromY,
  k,
  as: Tag = "div",
  className,
  children,
}: {
  kind: MomentKind;
  i?: number;
  delayMs?: number;
  tiltDeg?: number;
  fromY?: number;
  /** Replays the moment when it changes. */
  k?: React.Key;
  as?: "div" | "span" | "li" | "p" | "section";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Tag key={k} className={cn(MOMENT[kind], className)} style={momentStyle({ i, delayMs, tiltDeg, fromY })}>
      {children}
    </Tag>
  );
}
