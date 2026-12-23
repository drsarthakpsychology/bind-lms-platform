"use client";

import * as React from "react";

import { useLive } from "@/components/motion";
import { SOCH_BLEND, SOCH_BOARD, SOCH_COLORS, SOCH_HEAD, SOCH_HOPS, SOCH_SMALL, sochLoop, sochParts, sochPose, type SochPart, type SochShape, type SochState } from "@/lib/soch/rig";
import { cn } from "@/lib/utils";
import css from "./soch.module.css";

export { SOCH_STATES, type SochState } from "@/lib/soch/rig";

function Shapes({ list }: { list?: SochShape[] }) {
  return list?.map((s, i) => (
    <path key={i} d={s.d} fill={s.f ? SOCH_COLORS[s.f] : "none"} stroke={s.s ? SOCH_COLORS[s.s] : undefined} strokeWidth={s.s ? s.w : undefined} />
  ));
}

/** Does this part, or anything inside it, have a white edge to draw? */
const hasEdge = (p: SochPart): boolean => Boolean(p.edge?.length || p.kids?.some(hasEdge));

function Part({ part, state, small, edge }: { part: SochPart; state: SochState; small: boolean; edge: boolean }) {
  if (edge && !hasEdge(part)) return null;
  const q = sochPose(part, state, small);
  const loop = q.o ? sochLoop(part, state) : undefined;
  const [px, py] = part.p;
  return (
    <g className={css.part} style={{ transform: `translate(${px + q.x}px, ${py + q.y}px) rotate(${q.r}deg) scale(${q.s})`, opacity: q.o }}>
      <g className={loop && css[loop]} style={loop && part.lag ? { animationDelay: `${-part.lag * 1.7}s` } : undefined}>
        <g transform={`translate(${-px} ${-py})`}>
          <Shapes list={edge ? part.edge : part.shapes} />
          {part.kids?.map((k) => <Part key={k.id} part={k} state={state} small={small} edge={edge} />)}
        </g>
      </g>
    </g>
  );
}

const Drawing = React.memo(function Drawing({ state, small }: { state: SochState; small: boolean }) {
  const parts = sochParts(small);
  return (
    <svg viewBox={(small ? SOCH_HEAD : SOCH_BOARD).join(" ")} width="100%" height="100%" strokeLinecap="round" strokeLinejoin="round" focusable="false">
      {/* The white sticker edge of every part goes under all of them. */}
      {[true, false].map((edge) => parts.map((p) => <Part key={`${edge}-${p.id}`} part={p} state={state} small={small} edge={edge} />))}
    </svg>
  );
});

/**
 * Soch, VIBHA's own brain in headphones. Decoration only: hidden from screen
 * readers, so the words beside him must say everything. Change `state` and he
 * blends into it. His small loops run only while he is on screen, and with
 * reduced motion he is a still picture.
 *
 * Good places: answer feedback, a finished task, an empty or loading screen.
 * Never: beside study text, in a timed test, or while marking attendance.
 *
 *   <Soch state="right" size={96} />
 */
export function Soch({ state = "idle", size = 120, still = false, brief = false, className }: { state?: SochState; /** Width and height in px. At 44 or under only the head is drawn. */ size?: number; /** No movement at all. */ still?: boolean; /** The small loops play a few times, then he rests. */ brief?: boolean; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  useLive(ref);
  React.useEffect(() => {
    const el = ref.current;
    if (still || !el?.animate || !SOCH_HOPS.includes(state)) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const hop = el.animate(
      [{ transform: "none" }, { transform: "translateY(3%) scale(1.04, .95)", offset: 0.22 }, { transform: "translateY(-7%) scale(.98, 1.03)", offset: 0.55 }, { transform: "none" }],
      { duration: SOCH_BLEND + 100, easing: "ease-out" },
    );
    return () => hop.cancel();
  }, [state, still]);
  return (
    <span ref={ref} aria-hidden="true" data-soch={state} className={cn(css.soch, still && css.still, brief && css.brief, className)} style={{ width: size, height: size }}>
      <Drawing state={state} small={size <= SOCH_SMALL} />
    </span>
  );
}
