"use client";

import * as React from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/utils";
import s from "./moments.module.css";

/**
 * Small shared pieces for the moment after an answer, used by the practice
 * drills so they all behave the same way:
 *
 *   useFocusWhen     moves keyboard and screen-reader focus to the feedback
 *                    when it appears (the answer buttons switch off at that
 *                    moment, which would otherwise drop focus to the page)
 *   useFocusOnStep   moves focus to the new question when the step changes
 *   ResultWord       the verdict in words with an icon, never colour alone
 *   SrStatus         a line only screen readers hear (a result, time left)
 *   moments          the small signature motions (transform and opacity only,
 *                    off with Reduce Motion)
 */

/** A ref for the block to focus when `on` turns true (not on first paint). */
export function useFocusWhen<T extends HTMLElement = HTMLDivElement>(on: boolean) {
  const ref = React.useRef<T | null>(null);
  const was = React.useRef(on);
  React.useEffect(() => {
    if (on && !was.current) ref.current?.focus();
    was.current = on;
  }, [on]);
  return ref;
}

/** A ref for the block to focus each time `step` changes (not on first paint). */
export function useFocusOnStep<T extends HTMLElement = HTMLDivElement>(step: unknown) {
  const ref = React.useRef<T | null>(null);
  const first = React.useRef(true);
  React.useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    // A long case can leave the reader far down the page: bring the new step to the top.
    if (typeof el.scrollIntoView === "function") el.scrollIntoView({ block: "start", behavior: prefersReducedMotion() ? "auto" : "smooth" });
  }, [step]);
  return ref;
}

function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Classes for a block that takes focus from code: no outline for touch, the ring for keyboards. */
export const FOCUS_BLOCK = "scroll-mt-20 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/** The verdict in words, with its icon in a disc. Colour only repeats what the words say. */
export function ResultWord({ ok, children, className, as: Tag = "p" }: { ok: boolean; children: React.ReactNode; className?: string; as?: "p" | "h2" | "h3" }) {
  return (
    <Tag className={cn("flex items-center gap-2 text-base font-semibold", ok ? "text-status-success-fg" : "text-destructive", className)}>
      <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-2 border-foreground text-foreground", ok ? "bg-primary text-primary-foreground" : "bg-card", s.land)}>
        {ok ? <Check className="size-4" strokeWidth={3} /> : <X className="size-4" strokeWidth={3} />}
      </span>
      <span>{children}</span>
    </Tag>
  );
}

/** A line only screen readers hear, said once when it changes. */
export function SrStatus({ children }: { children: React.ReactNode }) {
  return (
    <span role="status" className="sr-only">
      {children}
    </span>
  );
}

/** The signature motions (see moments.module.css). */
export const moments = s;
