"use client";

import * as React from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/** Where each group's mark was last drawn (from its group's left edge), so the next one starts there. */
const LAST = new Map<string, { left: number; width: number; at: number }>();

/**
 * The filled mark of a tab row: it sits inside the open tab and slides there
 * from the tab that was open before. The browser's own animation, so a row of
 * tabs does not need the whole motion library (about 40 KB on every lecture
 * page). Put it in a `relative` tab; `group` names the row.
 */
export function SlideMark({ group, className }: { group: string; className: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const still = React.useRef(true);
  React.useLayoutEffect(() => {
    still.current = reduce !== false;
  }, [reduce]);

  React.useLayoutEffect(() => {
    const el = ref.current;
    const tab = el?.parentElement;
    if (!el || !tab) return;
    const now = { left: tab.offsetLeft, width: tab.offsetWidth };
    const was = LAST.get(group);
    // Only from a mark that was here a moment ago, not from an earlier visit to the page.
    if (was && !still.current && performance.now() - was.at < 100 && (was.left !== now.left || was.width !== now.width))
      el.animate?.([{ left: `${was.left - now.left}px`, width: `${was.width}px` }, { left: "0px", width: `${now.width}px` }], { duration: 320, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
    return () => void LAST.set(group, { left: tab.offsetLeft, width: tab.offsetWidth, at: performance.now() });
  }, [group]);

  return <span ref={ref} aria-hidden className={className} />;
}
