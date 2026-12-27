"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { cn } from "@/lib/utils";

/**
 * Working through a queue one item at a time (a doubt to answer, a hand-in to
 * check): a bar fixed to the bottom of the screen with the decision on the
 * left and Previous / "3 of 41" / Next on the right. J or the right arrow
 * opens the next one, K or the left arrow the one before, unless the admin is
 * typing. The page gives the addresses; this only moves between them.
 */

const quiet =
  "inline-flex h-11 min-w-11 shrink-0 items-center justify-center gap-1.5 rounded-md border border-[var(--ds-card-line)] bg-background px-3 type-small font-semibold whitespace-nowrap outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:border-foreground/60 hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring aria-disabled:pointer-events-none aria-disabled:opacity-45 lg:pointer-fine:h-9";

/** True while a key press belongs to a text box, a menu or an open sheet. */
export function typingIn(target: EventTarget | null): boolean {
  const t = target as HTMLElement | null;
  if (!t || typeof t.tagName !== "string") return false;
  return t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
}

/** Which way a key moves through the queue, or null. */
export function queueKey(e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "shiftKey">): "next" | "prev" | null {
  if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return null;
  if (e.key === "j" || e.key === "J" || e.key === "ArrowRight") return "next";
  if (e.key === "k" || e.key === "K" || e.key === "ArrowLeft") return "prev";
  return null;
}

export function QueueNav({
  prevHref,
  nextHref,
  position,
  total,
  left,
  note,
  children,
  className,
}: {
  prevHref: string | null;
  nextHref: string | null;
  /** 1-based place in the queue; 0 when this item is not in the queue any more. */
  position: number;
  total: number;
  /** How many still need a decision ("12 to check"). */
  left?: string;
  /** A quiet line over the bar (an error, "Saved"). */
  note?: React.ReactNode;
  /** The decision controls. */
  children?: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || typingIn(e.target)) return;
      if (document.querySelector('[role="dialog"][data-state="open"], [role="menu"][data-state="open"]')) return;
      const dir = queueKey(e);
      const href = dir === "next" ? nextHref : dir === "prev" ? prevHref : null;
      if (!href) return;
      e.preventDefault();
      // Next and Previous take this one's place, so Back goes to the list, not through every one looked at.
      router.replace(href);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router, prevHref, nextHref]);

  const place = position > 0 ? `${position} of ${total}` : total ? `${total} in this list` : "";
  return (
    <div
      data-queue-nav
      className={cn(
        // Above the phone tab bar; flush to the bottom from 1024px.
        "sticky bottom-[var(--nav-h,0px)] z-20 mt-auto flex min-w-0 flex-col gap-2 border-t border-[var(--ds-card-line)] bg-background py-3 lg:bottom-0",
        className,
      )}
    >
      {note}
      <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">{children}</div>
        <nav aria-label="Queue" className="ml-auto flex shrink-0 items-center gap-2">
          <span className="type-small text-muted-foreground type-num" role="status">
            {place}
            {left ? <span className="hidden sm:inline">{place ? " · " : ""}{left}</span> : null}
          </span>
          <Link replace href={prevHref ?? "#"} aria-disabled={!prevHref || undefined} tabIndex={prevHref ? undefined : -1} aria-keyshortcuts="K ArrowLeft" title="Previous (K)" className={quiet}>
            <span aria-hidden>←</span>
            <span className="sr-only sm:not-sr-only">Previous</span>
          </Link>
          <Link replace href={nextHref ?? "#"} aria-disabled={!nextHref || undefined} tabIndex={nextHref ? undefined : -1} aria-keyshortcuts="J ArrowRight" title="Next (J)" className={quiet}>
            <span className="sr-only sm:not-sr-only">Next</span>
            <span aria-hidden>→</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
