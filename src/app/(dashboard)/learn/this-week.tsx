import * as React from "react";
import Link from "next/link";
import { Check, Lock, Play } from "lucide-react";

import { Section } from "@/components/ds";
import { BlockMeter } from "@/components/ds/tiles";
import type { HomeModel } from "@/lib/home/model";
import type { OverviewLesson } from "@/components/course/course-overview-view";
import { cn } from "@/lib/utils";
import { sectionsAround, weekToShow } from "./this-week-logic";

const WORD: Record<OverviewLesson["state"], string> = { next: "Up next", done: "Watched", started: "Started", open: "Not watched yet", live: "Not live yet", later: "Opens later" };

const row = "-mx-2 flex min-h-12 min-w-0 items-center gap-3 rounded-lg px-2 py-2";
const press = "outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring";
const list = "flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]";
const more = "-my-2 inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 hover:underline";

function Mark({ done, locked, now }: { done: boolean; locked?: boolean; now?: boolean }) {
  return (
    <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] [&_svg]:size-3.5", done ? "border-transparent bg-primary text-primary-foreground" : now ? "border-transparent bg-brand text-brand-foreground" : "border-[var(--ds-card-line)] text-muted-foreground")}>
      {done ? <Check strokeWidth={3} /> : locked ? <Lock /> : now ? <Play className="fill-current" /> : null}
    </span>
  );
}

/**
 * Learn on a computer: under the tiles, this week's lectures with their ticks,
 * and the study topic the student is in. Phones keep the tiles alone; the same
 * lists are one tap away there.
 */
export function ThisWeek({ home, lecturesHref }: { home: Pick<HomeModel, "main" | "learn" | "studyNext" | "studyOpen">; lecturesHref: string }) {
  const week = home.main ? weekToShow(home.main) : null;
  const study = home.studyOpen && home.learn && home.studyNext && home.studyNext.kind !== "done" ? sectionsAround(home.studyNext.module, "section" in home.studyNext ? home.studyNext.section.id : undefined, home.learn.study.done) : null;
  if (!week && !study) return null;
  return (
    <div className={cn("hidden min-w-0 gap-12 lg:grid", week && study && "lg:grid-cols-2")}>
      {week ? (
        <Section title={week.isCurrent ? "This week's lectures" : `Lectures, week ${week.num}`} action={<Link href={lecturesHref} className={more}>All lectures</Link>}>
          <BlockMeter done={week.done} total={week.total} label={`${week.done} of ${week.total} watched`} />
          <ul className={list}>
            {week.lessons.map((l) => {
              const body = (
                <>
                  <Mark done={l.state === "done"} locked={!l.href} now={l.state === "next" || l.state === "started"} />
                  <span className="min-w-0 flex-1">
                    <span className="block type-body font-semibold [overflow-wrap:anywhere]">{l.title}</span>
                    <span className="block type-small text-muted-foreground">Lecture {l.number}, {WORD[l.state].toLowerCase()}</span>
                  </span>
                </>
              );
              return <li key={l.id}>{l.href ? <Link href={l.href} className={cn(row, press)}>{body}</Link> : <span className={cn(row, "text-muted-foreground")}>{body}</span>}</li>;
            })}
          </ul>
        </Section>
      ) : null}
      {study ? (
        <Section title={study.title} action={<Link href={study.href} className={more}>All sections</Link>}>
          <p className="type-small text-muted-foreground type-num">{study.read} of {study.total} sections read</p>
          <ul className={list}>
            {study.rows.map((s) => (
              <li key={s.id}>
                <Link href={s.href} aria-current={s.now ? "step" : undefined} className={cn(row, press)}>
                  <Mark done={s.done} now={s.now} />
                  <span className="min-w-0 flex-1">
                    <span className="block type-body font-semibold [overflow-wrap:anywhere]">{s.title}</span>
                    <span className="block type-small text-muted-foreground">{s.done ? "Read" : s.now ? "You are here" : "Not read yet"}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}
    </div>
  );
}
