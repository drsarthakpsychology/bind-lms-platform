"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Loader2, Users } from "lucide-react";
import { setCohortLessons } from "../../cohorts/actions";
import { shareLabel, type CourseCohortLite } from "@/lib/cohorts/rules";
import { cn } from "@/lib/utils";
import { SAVE_FAILED } from "@/components/ds/save";
import { useRowPatches } from "@/components/admin/optimistic";

/** The chip(s) saying which cohorts can watch a lecture. */
export function LessonCohortChips({ sharedWith, cohorts }: { sharedWith: string[]; cohorts: CourseCohortLite[] }) {
  const label = shareLabel(sharedWith, cohorts);
  if (label.kind === "none") {
    return (
      <span className="inline-flex items-center rounded bg-status-alert-bg px-1.5 py-0.5 type-caption font-semibold text-status-alert-fg">
        Not shared, no batch can see it
      </span>
    );
  }
  const names = label.kind === "all" ? ["All batches"] : label.names;
  return (
    <>
      {names.map((n) => (
        <span key={n} className="inline-flex items-center gap-1 rounded bg-[var(--ds-tint)] px-1.5 py-0.5 type-caption text-foreground">
          <Users className="size-3 text-muted-foreground" aria-hidden />
          {n}
        </span>
      ))}
    </>
  );
}

/**
 * Change who can watch one lecture: one tick per cohort of this course.
 * Each tick saves straight away.
 */
export function LessonCohortEditor({ lessonId, lessonTitle, sharedWith, cohorts }: { lessonId: string; lessonTitle: string; sharedWith: string[]; cohorts: CourseCohortLite[] }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  const [err, setErr] = React.useState<string | null>(null);
  // A tick changes at once; if the save fails it goes back and the line says why.
  const ticks = useRowPatches<boolean>(sharedWith);
  const isOn = (id: string) => ticks.patches.get(id) ?? sharedWith.includes(id);
  if (!cohorts.length) return null;

  const toggle = async (cohortId: string, on: boolean) => {
    if (busy) return;
    setBusy(cohortId);
    setErr(null);
    ticks.set([cohortId], on);
    const res = await setCohortLessons(cohortId, [lessonId], on).catch(() => ({ error: SAVE_FAILED }));
    setBusy(null);
    if (res.error) {
      ticks.drop([cohortId]);
      setErr(`Not saved, the tick went back. ${res.error}`);
      return;
    }
    ticks.settle([cohortId]);
    router.refresh();
  };

  return (
    <details className="group/share relative">
      <summary
        className="inline-flex min-h-11 cursor-pointer list-none items-center gap-0.5 rounded type-caption font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-0 [&::-webkit-details-marker]:hidden"
        aria-label={`Change who can watch ${lessonTitle}`}
      >
        Change
        <ChevronDown className="size-3.5 transition-transform duration-fast ease-snappy group-open/share:rotate-180" aria-hidden />
      </summary>
      <fieldset className="mt-2 w-full min-w-56 space-y-1 rounded-md border border-[var(--ds-card-line)] bg-background p-2.5 shadow-[var(--ds-shadow-pop,0_8px_24px_rgb(0_0_0/0.12))] sm:absolute sm:left-0 sm:z-20 sm:w-64">
        <legend className="sr-only">Who can watch {lessonTitle}</legend>
        <p className="px-1 pb-1 text-caption font-semibold text-muted-foreground">Who can watch it</p>
        {cohorts.map((c) => (
          <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-1.5 type-small font-semibold hover:bg-[var(--ds-tint)] lg:pointer-fine:min-h-9">
            <input
              type="checkbox"
              checked={isOn(c.id)}
              disabled={busy !== null}
              onChange={(e) => toggle(c.id, e.target.checked)}
              className="size-5 accent-[var(--link)]"
            />
            <span className="min-w-0 flex-1 break-words">
              {c.name}
              {c.status === "ended" ? <span className="font-normal text-muted-foreground"> · ended</span> : null}
            </span>
            {busy === c.id ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : null}
          </label>
        ))}
        {err ? (
          <p role="alert" className={cn("px-1 text-caption font-semibold text-status-alert-fg")}>
            {err}
          </p>
        ) : null}
      </fieldset>
    </details>
  );
}
