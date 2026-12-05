"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import s from "./graphics.module.css";

const ACTIVE = '[role="tab"][aria-selected="true"], a[aria-current="page"]';

/**
 * Wrap a row of underlined tabs (`TabRow`): one underline slides from the old
 * tab to the new one instead of jumping. It only moves a 2px bar with
 * `transform`; the tabs themselves are untouched, so they take a click from
 * the first frame and keep their own focus ring and press feedback.
 *
 * Before the script has measured the row (server render, no JavaScript) each
 * tab keeps its own underline. The bar is placed without a transition the
 * first time, so it never slides in from the corner. Reduce Motion: the bar
 * jumps to the new tab.
 */
export function TabGlide({ children, className }: { children: React.ReactNode; className?: string }) {
  const box = React.useRef<HTMLDivElement>(null);
  const bar = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const el = box.current;
    const b = bar.current;
    if (!el || !b) return;
    let raf = 0;
    const place = () => {
      const on = el.querySelector<HTMLElement>(ACTIVE);
      if (!on) {
        el.removeAttribute("data-ready");
        return;
      }
      const a = on.getBoundingClientRect();
      const r = el.getBoundingClientRect();
      if (!a.width) return;
      b.style.transform = `translateX(${(a.left - r.left).toFixed(1)}px) scaleX(${a.width.toFixed(1)})`;
      // First placement: no transition. From the next frame on, changes slide.
      if (!el.hasAttribute("data-ready")) {
        el.setAttribute("data-ready", "");
        raf = requestAnimationFrame(() => el.setAttribute("data-ready", "go"));
      }
    };
    const soon = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(place);
    };
    place();
    const mo = new MutationObserver(soon);
    mo.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected", "aria-current"] });
    const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(soon);
    ro?.observe(el);
    // The row scrolls sideways on a narrow phone: keep the bar under its tab.
    el.addEventListener("scroll", soon, { capture: true, passive: true });
    return () => {
      cancelAnimationFrame(raf);
      mo.disconnect();
      ro?.disconnect();
      el.removeEventListener("scroll", soon, { capture: true });
    };
  }, []);

  return (
    <div ref={box} data-glide className={cn(s.glide, className)}>
      {children}
      <span ref={bar} aria-hidden className={s.glideBar} />
    </div>
  );
}
