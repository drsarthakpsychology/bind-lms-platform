"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * MobileStickyAction: the single thumb-reachable primary action.
 *
 * The mobile principle: every screen answers "what is the ONE thing I do
 * next?". This bar pins that action above the safe area (and above the bottom
 * tab bar where one is present) so it is reachable at every scroll position,
 * never buried below the fold behind a video, a quiz, or a long form.
 *
 * Compose a `Button` (or buttonVariants link) as the primary `children`.
 * `meta` is an optional context line ("Lesson 3 of 8", "Draft saved.") that
 * keeps the user oriented without stealing the action's emphasis.
 *
 * Safe-area + bottom-nav: the bar sits above the shared shell inset via the
 * `--nav-h` token when `offsetForNav` is set (shell pages), or flush to the
 * bottom safe area when it is not (immersive full-screen pages like the sim).
 */
export function MobileStickyAction({
  children,
  meta,
  offsetForNav = false,
  wide = false,
  className,
}: {
  children: React.ReactNode;
  /** Optional context line above the action (position, saved state). */
  meta?: React.ReactNode;
  /** Pad above the bottom nav when the shell tab bar is visible. */
  offsetForNav?: boolean;
  /** The page under it takes the whole width (a lecture): the buttons end where the page ends. */
  wide?: boolean;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  // The page pads its bottom by --sticky-h. A fixed 6.25rem guess left a gap
  // or hid the last line when the meta line wrapped or the button grew, so
  // measure the real bar and hand its height to the CSS (globals.css).
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const root = document.documentElement;
    const write = () => root.style.setProperty("--sticky-measured", `${Math.ceil(el.getBoundingClientRect().height)}px`);
    write();
    const ro = new ResizeObserver(write);
    ro.observe(el);
    return () => {
      ro.disconnect();
      root.style.removeProperty("--sticky-measured");
    };
  }, []);
  return (
    <div
      ref={ref}
      className={cn(
        // sticky-action: the page pads its bottom by --sticky-h (globals.css) so nothing hides under the bar.
        "sticky-action fixed inset-x-0 bottom-0 z-40 border-t-2 border-border bg-background/95 backdrop-blur-sm",
        className,
      )}
      style={{
        // offsetForNav: the --nav-h margin already includes the safe-area
        // inset, so drop the bar's own safe-area padding here (double-count).
        // Immersive pages (sim): the bar sits flush to the bottom, so keep it.
        // --free-inset is the safe-area inset when no tab bar is on screen
        // (lesson pages, tablets) and 0 when the tab bar already covers it.
        paddingBottom: offsetForNav ? "calc(0.75rem + var(--free-inset, 0px))" : "max(env(safe-area-inset-bottom), 0.75rem)",
        ...(offsetForNav ? { marginBottom: "var(--nav-h, 0px)" } : null),
      }}
    >
      <div className={cn("mx-auto flex w-full flex-col gap-1.5 px-4 pt-3", wide ? "max-w-7xl sm:px-6" : "max-w-2xl")}>
        {meta ? (
          <div className="text-caption font-medium text-muted-foreground">{meta}</div>
        ) : null}
        <div className="flex items-stretch gap-2">{children}</div>
      </div>
    </div>
  );
}
