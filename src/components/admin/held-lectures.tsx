"use client";

import * as React from "react";
import { X } from "lucide-react";
import { CLOSED_LABEL, heldSource, type HeldLecture } from "@/lib/cohorts/held";
import { cn } from "@/lib/utils";

/**
 * Exactly which lectures one person has right now, and where each comes
 * from. The same list (src/lib/cohorts/held.ts) the roster counts and the app
 * read, so "1 lecture" here is "1 lecture" everywhere.
 *
 * `onTakeAway` shows a Take away button on lectures given to this one person
 * (lectures from their cohort change on the cohort's page).
 */
export function HeldLectureList({
  held,
  name,
  onTakeAway,
  busy,
  v2 = false,
}: {
  held: HeldLecture[];
  name: string;
  onTakeAway?: (h: HeldLecture) => void;
  busy?: boolean;
  v2?: boolean;
}) {
  const open = held.filter((h) => h.open).length;
  return (
    <div data-testid="held-lectures">
      <p className={v2 ? "type-small font-semibold" : "text-sm font-semibold"}>
        {open === 0 ? `${name} has no lectures right now.` : `${name} has ${open} ${open === 1 ? "lecture" : "lectures"} right now.`}
        {held.length > open ? <span className="font-normal text-muted-foreground"> {held.length - open} more not open yet.</span> : null}
      </p>
      {held.length ? (
        <ul className={cn("mt-2", v2 ? "border-y border-[var(--ds-hairline)]" : "rounded-xl border-2 border-foreground/15")}>
          {held.map((h) => (
            <li key={h.id} className={cn("flex min-h-12 items-center gap-3 py-2", v2 ? "border-b border-[var(--ds-hairline)] last:border-0" : "border-b border-foreground/10 px-3 last:border-0")}>
              <span className="min-w-0 flex-1">
                <span className={cn("block font-semibold [overflow-wrap:anywhere]", v2 ? "type-small" : "text-sm")}>{h.title}</span>
                <span className={cn("block text-muted-foreground [overflow-wrap:anywhere]", v2 ? "type-caption" : "text-caption")}>
                  {h.courseTitle}
                  {h.week ? ` · Week ${h.week}` : ""} · {heldSource(h)}
                  {h.closed ? ` · ${CLOSED_LABEL[h.closed]}` : ""}
                </span>
              </span>
              {onTakeAway && h.given ? (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => onTakeAway(h)}
                  aria-label={`Take ${h.title} away from ${name}`}
                  className="inline-flex min-h-11 shrink-0 items-center gap-1 rounded-md border border-destructive px-2.5 text-xs font-semibold text-destructive outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 lg:pointer-fine:min-h-8"
                >
                  <X className="size-3.5" aria-hidden /> Take away
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
