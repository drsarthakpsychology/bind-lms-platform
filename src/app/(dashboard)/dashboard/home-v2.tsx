import type * as React from "react";
import { ArrowRight, BookOpen, ClipboardCheck, Dumbbell, Flame, Play, Sparkles, Stethoscope } from "lucide-react";
import { SochHello } from "@/components/soch";

import { Hero, PageFrame, Row, RowList, Section } from "@/components/ds";
import { HomeLoading } from "@/components/ds/loading";
import type { ContinueStep, TasksRow, UpNextRow } from "./next-step";
import { HomeSaveLine } from "./home-save-line";

/**
 * Home, new design (ui_v2). One purpose: carry on. Top to bottom:
 *   1. a quiet greeting with the date
 *   2. Continue, the only hero (large title, thin progress line, one button)
 *   3. Today: one line (goal ring and streak)
 *   4. Up next: at most three rows
 * Phones: one column that fits a 390x844 screen. From 768px: hero on the left
 * two thirds, Today and Up next in a narrow right column. No boxes.
 * Presentational; page.tsx loads the data.
 */

const UP_ICON = { lecture: Play, study: BookOpen, weak: Dumbbell, daily: Stethoscope } as const;

export type HomeV2Props = {
  adminPreview: boolean;
  welcomeBack: boolean;
  /** "Sat, 14 Nov" */
  dateLine: string;
  step: ContinueStep;
  /** 0 to 100 for the hero's thin line; null hides it. */
  progress: { pct: number; label: string } | null;
  /** Everything is finished and nothing new is open. */
  allDone: boolean;
  goal: { points: number; goal: number; streak: number } | null;
  upNext: UpNextRow[];
  /** "Tasks": shown first in Up next while a lecture task is open. */
  tasksRow?: TasksRow | null;
  /** Sent here from a section that is switched off for this student. */
  sectionOff?: boolean;
  /** Today's schedule (sessions, OPD day, the admin's note), when the clinic has any. */
  clinic?: React.ReactNode;
};

/** A 28px ring: how much of today's goal is done. The Home colour on its wash. */
function GoalRing({ pct }: { pct: number }) {
  const r = 11;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 28 28" className="size-7 shrink-0 -rotate-90" aria-hidden>
      <circle cx="14" cy="14" r={r} fill="none" strokeWidth="4" className="stroke-[var(--area-wash,var(--ds-hairline))]" />
      <circle cx="14" cy="14" r={r} fill="none" strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} className="stroke-[var(--area-deep,var(--foreground))]" />
    </svg>
  );
}

/** The day's goal as a share done (never a second kind of points), and the days in a row. */
export function Today({ goal }: { goal: NonNullable<HomeV2Props["goal"]> }) {
  const pct = Math.min(100, Math.round((goal.points / Math.max(1, goal.goal)) * 100));
  return (
    <div className="flex min-h-14 min-w-0 items-center gap-3">
      <GoalRing pct={pct} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="type-body font-semibold type-num">{pct >= 100 ? "Today's goal met" : pct > 0 ? `${pct}% of today's goal` : "Answer a few questions today"}</span>
        <span className="flex min-w-0 items-center gap-x-1 type-small text-muted-foreground type-num">
          <Flame className="size-4 shrink-0" aria-hidden />
          {`${goal.streak} day${goal.streak === 1 ? "" : "s"} in a row`}
        </span>
      </span>
    </div>
  );
}

export function HomeV2({ adminPreview, welcomeBack, dateLine, step, progress, allDone, goal, upNext, tasksRow = null, sectionOff = false, clinic }: HomeV2Props) {
  const hero = allDone
    ? { context: "All caught up", title: "Nothing left to do today.", meta: "Revise a weak topic or try a case while you wait for the next lecture.", href: "/practise", cta: "Practise" }
    : {
        context: !welcomeBack && step.kind === "lecture" ? "Start your first lecture" : step.eyebrow,
        title: step.title,
        meta: step.meta,
        href: step.href,
        cta: step.cta,
      };
  return (
    <PageFrame area="home" className="gap-6 md:gap-[var(--ds-section)]">
      <div className="flex flex-col gap-1">
        {adminPreview ? (
          <p className="flex items-center gap-2 type-small text-muted-foreground">
            <Sparkles className="size-4 shrink-0" aria-hidden /> You are seeing what students see.
          </p>
        ) : null}
        <h1 className="type-small text-muted-foreground">
          {welcomeBack ? "Welcome back" : "Welcome to VIBHA"} <span aria-hidden>·</span> <span className="type-num">{dateLine}</span>
        </h1>
        {sectionOff ? (
          <p role="status" className="type-small font-semibold">
            That section is not open for you. Ask the VIBHA team if you need it.
          </p>
        ) : null}
        {!welcomeBack && step.kind === "lecture" ? <SochHello /> : null}
      </div>

      <div className="grid min-w-0 gap-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:gap-12">
        <Hero
          context={hero.context}
          title={hero.title}
          meta={hero.meta}
          progress={!allDone && progress && progress.pct > 0 ? progress.pct : undefined}
          progressLabel={progress?.label}
          action={{ href: hero.href, label: hero.cta, icon: <ArrowRight /> }}
          below={<HomeSaveLine />}
          // Wide screens: the card ends under its button instead of stretching to the height of the right column.
          className="md:self-start"
        />

        <div className="flex min-w-0 flex-col gap-6">
          {clinic}
          {goal ? (
            <Section id="today" title="Today">
              <div className="border-y border-[var(--ds-hairline)]">
                <Today goal={goal} />
              </div>
            </Section>
          ) : null}

          {upNext.length || tasksRow ? (
            <Section id="up-next" title="Up next">
              <RowList>
                {tasksRow ? <Row key="tasks" href={tasksRow.href} icon={<ClipboardCheck />} title={tasksRow.title} meta={tasksRow.meta} /> : null}
                {upNext.map((r) => {
                  const Icon = UP_ICON[r.kind];
                  return <Row key={r.kind} href={r.href} icon={<Icon />} title={r.title} meta={r.meta} />;
                })}
              </RowList>
            </Section>
          ) : null}
        </div>
      </div>
    </PageFrame>
  );
}

/**
 * Home while its data comes: the same shape the route's loading screen has
 * just drawn (HomeLoading), held still so nothing blinks between the two.
 */
export function HomeV2Skeleton() {
  return <HomeLoading still />;
}
