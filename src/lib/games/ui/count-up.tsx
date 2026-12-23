"use client";

import * as React from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Fast at first, then easing in to the end (close to cubic-bezier(0.16, 1, 0.3, 1)). */
const ease = (t: number) => (t >= 1 ? 1 : 1 - 2 ** (-10 * t));

/**
 * A number that counts up to `value` when it changes. The server (and
 * reduced-motion users) render the final value; the effect animates text
 * content only, so nothing re-renders per frame.
 */
export function CountUp({ value, from: start = 0, duration = 0.8, delay = 0, format = String, className }: { value: number; from?: number; duration?: number; delay?: number; format?: (n: number) => string; className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const from = React.useRef(start);
  const fmt = React.useRef(format);
  React.useEffect(() => {
    fmt.current = format;
  });
  React.useEffect(() => {
    const el = ref.current;
    if (!el || reduce !== false) {
      from.current = value;
      return;
    }
    el.textContent = fmt.current(Math.round(from.current));
    const first = from.current;
    from.current = value;
    const start = performance.now() + delay * 1000;
    let frame = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / (duration * 1000)));
      el.textContent = fmt.current(Math.round(first + (value - first) * ease(t)));
      if (t < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [value, duration, delay, reduce]);
  return (
    <span ref={ref} className={className} aria-live="polite">
      {format(value)}
    </span>
  );
}
