"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import { COHORT_COOKIE } from "@/lib/admin/cohort-cookie";
import { cn } from "@/lib/utils";
import { controlV2 } from "./filter-bar";

/**
 * Pick the cohort an admin screen works on. Live cohorts first, then a
 * "Completed cohorts" group, so the default workspace stays on the cohort
 * that runs now. The choice is remembered in a cookie (read by the page when
 * the address has no ?cohort=), so the next visit opens on the same cohort.
 */

export type SwitchCohort = { id: string; name: string; completed?: boolean };

/** Remember the cohort for a year (the page reads it on the server). */
export function rememberCohort(id: string): void {
  try {
    document.cookie = `${COHORT_COOKIE}=${encodeURIComponent(id)}; path=/admin; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  } catch {
    // Cookies blocked: the address still carries the cohort.
  }
}

/** `href` is the address with `{cohort}` where the cohort id goes (a string, so a server page can pass it). */
export function CohortSwitcher({ cohorts, current, href, className }: { cohorts: readonly SwitchCohort[]; current: string; href: string; className?: string }) {
  const router = useRouter();
  const id = React.useId();
  const [pending, start] = React.useTransition();
  const [showEnded, setShowEnded] = React.useState(false);
  // Ended (completed) batches stay out of the list unless "Show ended batches" is ticked, or one is open now.
  const live = cohorts.filter((c) => !c.completed);
  const done = cohorts.filter((c) => c.completed && (showEnded || c.id === current));
  const hidden = cohorts.filter((c) => c.completed && c.id !== current).length;
  const me = cohorts.find((c) => c.id === current);
  if (cohorts.length < 2) return me ? <p className="type-small font-semibold">{me.name}</p> : null;
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-2", className)}>
      <label htmlFor={id} className="sr-only">
        Cohort
      </label>
      <select
        id={id}
        value={current}
        aria-busy={pending || undefined}
        onChange={(e) => {
          const next = e.target.value;
          rememberCohort(next);
          start(() => router.push(href.replace("{cohort}", encodeURIComponent(next))));
        }}
        className={cn(controlV2, "max-w-[16rem] pr-8 font-semibold", pending && "opacity-70")}
      >
        {live.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
        {done.length ? (
          <optgroup label="Ended batches">
            {done.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </optgroup>
        ) : null}
      </select>
      {hidden ? (
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 type-caption text-muted-foreground lg:min-h-0">
          <input type="checkbox" checked={showEnded} onChange={(e) => setShowEnded(e.target.checked)} className="size-4 accent-[var(--link)]" />
          Show ended batches
        </label>
      ) : null}
    </span>
  );
}
