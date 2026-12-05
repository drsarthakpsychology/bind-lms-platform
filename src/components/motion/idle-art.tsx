"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import s from "./graphics.module.css";
import { useLive } from "./live";

/**
 * Small drawings for empty, waiting and idle states, in the VIBHA shapes
 * (2px ink outline, hard offset shadow, the rule ending in a lime square).
 * They sit in the `art` slot of `EmptyLine`, or beside a waiting line.
 *
 *   page    a sheet with its closing rule, the lime square blinking like a cursor (nothing here yet)
 *   search  a lens passing over faint rows (nothing matches)
 *   done    a stamped tick resting on its shadow (all caught up)
 *   wait    three squares taking turns (working on it)
 *
 * Decoration only (aria-hidden, no pointer events): the words next to it say
 * what is going on. Each moves slowly, only while it is on screen and the tab
 * is showing, and stands still with Reduce Motion.
 */
export type IdleKind = "page" | "search" | "done" | "wait";

export function IdleArt({ kind, size = 64, className }: { kind: IdleKind; size?: number; className?: string }) {
  const ref = React.useRef<SVGSVGElement>(null);
  useLive(ref);
  const common = { ref, "aria-hidden": true, "data-idle": kind, width: size, height: kind === "wait" ? size / 3 : size, className: cn(s.idle, "shrink-0", className) } as const;

  if (kind === "wait") {
    return (
      <svg {...common} viewBox="0 0 48 16">
        {[0, 1, 2].map((k) => (
          <rect key={k} x={4 + k * 16} y={3} width={10} height={10} fill={k === 1 ? "var(--brand)" : "var(--primary)"} stroke="currentColor" strokeWidth={1.5} className={s.beat} style={{ ["--k" as string]: k }} />
        ))}
      </svg>
    );
  }

  if (kind === "search") {
    return (
      <svg {...common} viewBox="0 0 64 64" fill="none">
        <rect x={13} y={13} width={42} height={44} rx={4} fill="var(--hard-shadow-color, currentColor)" />
        <rect x={9} y={9} width={42} height={44} rx={4} fill="var(--card)" stroke="currentColor" strokeWidth={2} />
        {[20, 28, 36, 44].map((y, i) => (
          <line key={y} x1={16} x2={i % 2 ? 36 : 44} y1={y} y2={y} stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} strokeLinecap="round" />
        ))}
        <g className={s.scan}>
          <circle cx={34} cy={32} r={9} fill="var(--primary)" fillOpacity={0.55} stroke="currentColor" strokeWidth={2} />
          <line x1={41} y1={39} x2={48} y2={46} stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
        </g>
      </svg>
    );
  }

  if (kind === "done") {
    return (
      <svg {...common} viewBox="0 0 64 64" fill="none">
        <ellipse cx={34} cy={55} rx={16} ry={2.5} fill="currentColor" fillOpacity={0.18} />
        <g className={s.bob}>
          <circle cx={35} cy={31} r={19} fill="var(--hard-shadow-color, currentColor)" />
          <circle cx={32} cy={28} r={19} fill="var(--primary)" stroke="currentColor" strokeWidth={2} />
          <circle cx={32} cy={28} r={14.5} stroke="var(--primary-foreground)" strokeOpacity={0.5} strokeWidth={1} strokeDasharray="2 3" />
          <path d="M23.5 28.5l6 6 11.5-12.5" stroke="var(--primary-foreground)" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    );
  }

  return (
    <svg {...common} viewBox="0 0 64 64" fill="none">
      <g className={s.tilt}>
        <rect x={15} y={11} width={40} height={48} rx={4} fill="var(--hard-shadow-color, currentColor)" />
        <rect x={11} y={7} width={40} height={48} rx={4} fill="var(--card)" stroke="currentColor" strokeWidth={2} />
        <line x1={18} x2={38} y1={19} y2={19} stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} strokeLinecap="round" />
        <line x1={18} x2={44} y1={27} y2={27} stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} strokeLinecap="round" />
        <line x1={18} x2={32} y1={35} y2={35} stroke="currentColor" strokeOpacity={0.25} strokeWidth={2} strokeLinecap="round" />
        <line x1={18} x2={37} y1={46} y2={46} stroke="currentColor" strokeWidth={2} />
        <rect x={39} y={43} width={6} height={6} fill="var(--primary)" stroke="currentColor" strokeWidth={1.25} className={s.blink} />
      </g>
    </svg>
  );
}
