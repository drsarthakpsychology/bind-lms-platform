import * as React from "react";

import { cn } from "@/lib/utils";
import s from "./graphics.module.css";

/**
 * Motion graphics kit: the small brand-shape graphics that mark a result
 * (docs/design/MOTION_2026_11.md, section 8). All of it is CSS, server-safe
 * (no hooks), aria-hidden and pointer-events: none, so nothing here can take
 * a tap, delay a button or be read twice. With Reduce Motion the one-shots
 * show their end state and the burst is not drawn.
 *
 *   Burst            brand squares and rules fly out once (a good result)
 *   DrawnRule        the closing rule draws itself and its lime square lands
 *   StampBadge       a rubber stamp with a double ring that lands tilted
 *   SketchUnderline  a hand-drawn underline that draws itself
 *   Sparks           three short hand-drawn emphasis strokes
 */

/* ------------------------------------------------------------------ */
/* Burst                                                               */
/* ------------------------------------------------------------------ */

const KINDS = ["", s.pieceBlue, s.pieceInk, s.pieceOpen, "", s.pieceBlue] as const;

/** A small, repeatable random number from a seed (same seed, same burst). */
function seeded(seed: number) {
  let v = (seed * 2654435761) >>> 0 || 1;
  return () => {
    v ^= v << 13;
    v >>>= 0;
    v ^= v >> 17;
    v ^= v << 5;
    v >>>= 0;
    return v / 4294967296;
  };
}

/**
 * A one-shot burst of brand shapes from the middle of its parent (which must
 * be `relative`). Lime and blue squares with an ink edge, short ink rules and
 * an open square: the VIBHA shapes, not paper confetti. Change `k` to play it
 * again. Nothing is drawn with Reduce Motion.
 */
export function Burst({ count = 12, spread = 72, seed = 7, k, className }: { count?: number; spread?: number; seed?: number; k?: React.Key; className?: string }) {
  const n = Math.max(4, Math.min(16, Math.round(count)));
  const rnd = seeded(seed);
  const pieces = Array.from({ length: n }, (_, i) => {
    const ang = (i / n) * Math.PI * 2 + (rnd() - 0.5) * 0.5;
    const dist = spread * (0.65 + rnd() * 0.45);
    const kind = KINDS[i % KINDS.length];
    const rule = kind === s.pieceInk;
    const size = 6 + Math.round(rnd() * 4);
    return {
      kind,
      style: {
        "--x": `${Math.round(Math.cos(ang) * dist)}px`,
        // A little higher than wide, and falling slightly: thrown, not exploded.
        "--y": `${Math.round(Math.sin(ang) * dist * 0.85 - spread * 0.12)}px`,
        "--r": `${Math.round((rnd() - 0.5) * 220)}deg`,
        "--d": `${Math.round(rnd() * 90)}ms`,
        "--w": rule ? "14px" : `${size}px`,
        "--h": rule ? "2px" : `${size}px`,
      } as React.CSSProperties,
    };
  });
  return (
    <span key={k} aria-hidden data-burst className={cn(s.burst, className)}>
      {pieces.map((p, i) => (
        <i key={i} className={cn(s.piece, p.kind)} style={p.style} />
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* DrawnRule                                                           */
/* ------------------------------------------------------------------ */

/** The closing rule (2px ink line, lime square): the line draws itself, then the square lands. */
export function DrawnRule({ delayMs, className }: { delayMs?: number; className?: string }) {
  return (
    <span aria-hidden data-drawn-rule className={cn(s.rule, className)} style={delayMs ? ({ "--ds-moment-delay": `${Math.round(delayMs)}ms` } as React.CSSProperties) : undefined}>
      <span className={s.ruleLine} />
      <span className={s.ruleEnd} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* StampBadge                                                          */
/* ------------------------------------------------------------------ */

/**
 * A rubber stamp: lime (or ink) fill, 2px ink border and the second ring,
 * landing tilted with the shared stamp moment (`ds-stamp`). It carries its
 * word as real text, so it is read aloud; pass `decorative` when the same
 * word is already next to it.
 */
export function StampBadge({
  children,
  tone = "lime",
  tiltDeg = -5,
  delayMs,
  decorative = false,
  className,
}: {
  children: React.ReactNode;
  tone?: "lime" | "ink";
  tiltDeg?: number;
  delayMs?: number;
  decorative?: boolean;
  className?: string;
}) {
  const style = { "--ds-stamp-tilt": `${tiltDeg}deg`, ...(delayMs ? { "--ds-moment-delay": `${Math.round(delayMs)}ms` } : null) } as React.CSSProperties;
  return (
    <span
      aria-hidden={decorative || undefined}
      data-stamp
      style={style}
      className={cn(
        "ds-stamp pointer-events-none inline-flex shrink-0 items-center gap-1 rounded-md border-2 border-foreground px-2.5 py-1 font-mono text-[0.7rem] leading-none font-bold tracking-[0.18em] uppercase outline-2 outline-offset-2 outline-foreground select-none [&_svg]:size-3.5",
        tone === "lime" ? "bg-primary text-primary-foreground" : "bg-foreground text-background",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Sketch marks                                                        */
/* ------------------------------------------------------------------ */

/** A hand-drawn underline that draws itself, left to right. Put it under a word; it takes the text colour. */
export function SketchUnderline({ delayMs, className }: { delayMs?: number; className?: string }) {
  return (
    <svg aria-hidden data-sketch viewBox="0 0 120 8" preserveAspectRatio="none" className={cn(s.sketch, "block h-2 w-full", className)} style={delayMs ? ({ "--ds-moment-delay": `${Math.round(delayMs)}ms` } as React.CSSProperties) : undefined}>
      <path d="M2,5.2 C22,2.4 40,6.4 60,4.2 S100,2.6 118,4.8" pathLength={1} strokeWidth={2.5} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Three short hand-drawn strokes, the mark a pen makes beside something that matters. */
export function Sparks({ size = 20, delayMs, className }: { size?: number; delayMs?: number; className?: string }) {
  return (
    <svg aria-hidden data-sketch viewBox="0 0 24 24" width={size} height={size} className={cn(s.sketch, "inline-block shrink-0 align-[-0.15em]", className)} style={delayMs ? ({ "--ds-moment-delay": `${Math.round(delayMs)}ms` } as React.CSSProperties) : undefined}>
      <path d="M5,20 L9.5,13.6" pathLength={1} strokeWidth={2.4} style={{ ["--k" as string]: 0 }} />
      <path d="M12.5,11 L14,3.2" pathLength={1} strokeWidth={2.4} style={{ ["--k" as string]: 1 }} />
      <path d="M16,14.5 L22,11.4" pathLength={1} strokeWidth={2.4} style={{ ["--k" as string]: 2 }} />
    </svg>
  );
}
