"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import s from "./graphics.module.css";
import { useLive } from "./live";

/**
 * The calm wait moment, for the few waits that really are long: starting an
 * AI patient or a voice session, opening a file, building a mock test or its
 * result, finding a team, and any page still loading after a few seconds
 * (SlowState shows it). Nowhere else.
 *
 * A small drawing in the VIBHA shapes, the same family as IdleArt: an ink
 * square on its hard shadow, and a lime square that slides along a 2px ink
 * rule and settles at its end (the closing rule), in one slow breath
 * (--ds-breath, --ds-ease-calm). Then one plain line under it, left aligned
 * where the content will be.
 *
 * Transform and opacity only. It moves only while it is on screen and the tab
 * is showing (useLive); with Reduce Motion the drawing stands still, finished,
 * and the words say the rest. The drawing is decoration; the words are what a
 * screen reader hears (once, politely).
 */
export function WaitMoment({
  text,
  size = 96,
  inline = false,
  announce = true,
  className,
}: {
  /** One plain line: "Getting your patient ready", "Opening the file", "Finding your team". */
  text: React.ReactNode;
  /** Width of the drawing in px (its height is a third). */
  size?: number;
  /** The drawing beside the words instead of above them (a line inside a frame, as SlowState uses it). */
  inline?: boolean;
  /** Read the words out when they appear. Turn off when a parent already announces them. */
  announce?: boolean;
  className?: string;
}) {
  const ref = React.useRef<SVGSVGElement>(null);
  useLive(ref);
  return (
    <div
      role={announce ? "status" : undefined}
      aria-live={announce ? "polite" : undefined}
      data-wait-moment
      className={cn("flex min-w-0", inline ? "flex-row flex-wrap items-center gap-3" : "flex-col items-start gap-3", className)}
    >
      <svg ref={ref} aria-hidden data-idle="breath" width={size} height={size / 3} viewBox="0 0 96 32" fill="none" className={cn(s.idle, s.wait, "shrink-0")}>
        <rect x={6} y={6} width={20} height={20} rx={2} fill="var(--hard-shadow-color, currentColor)" />
        <rect x={3} y={3} width={20} height={20} rx={2} fill="var(--card)" stroke="currentColor" strokeWidth={2} />
        <line x1={32} x2={86} y1={23} y2={23} stroke="currentColor" strokeWidth={2} className={s.waitRule} />
        <rect x={86} y={19} width={8} height={8} fill="var(--primary)" stroke="currentColor" strokeWidth={1.5} className={s.waitSquare} />
      </svg>
      <p className="min-w-0 type-small text-muted-foreground [overflow-wrap:anywhere]">{text}</p>
    </div>
  );
}
