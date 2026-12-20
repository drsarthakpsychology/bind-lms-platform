"use client";

import * as React from "react";
import { Search } from "lucide-react";

import { OPEN_SEARCH_EVENT } from "@/lib/search/triggers";
import { cn } from "@/lib/utils";

/**
 * The admin search box: one tap (or Ctrl+K / ⌘K, or "/") finds a student by
 * name, roll number or email, a course, lecture, cohort, clinic session or
 * any admin page. It opens the site's one search (command-palette.tsx).
 */
export function AdminSearchBar({ className }: { className?: string }) {
  const [mac, setMac] = React.useState(false);
  React.useEffect(() => {
    // After the first paint only, so the server and browser render the same text.
    const id = requestAnimationFrame(() => setMac(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)));
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT))}
      aria-keyshortcuts="Control+K Meta+K"
      aria-label="Search students, courses, cohorts, sessions and admin pages"
      className={cn(
        "flex h-11 w-full min-w-0 items-center gap-3 rounded-md border border-[var(--ds-card-line)] bg-background px-3 text-left type-small text-muted-foreground outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:border-foreground/60 focus-visible:border-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-foreground" aria-hidden />
      <span className="min-w-0 flex-1 truncate">Search students, courses, pages…</span>
      <kbd aria-hidden className="hidden shrink-0 rounded border border-[var(--ds-hairline)] px-1.5 py-0.5 font-sans type-caption pointer-fine:inline">
        {mac ? "⌘K" : "Ctrl K"}
      </kbd>
    </button>
  );
}
