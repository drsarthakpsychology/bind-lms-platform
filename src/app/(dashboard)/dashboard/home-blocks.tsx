import type * as React from "react";
import { Award, BookOpen, CalendarDays, CalendarX2, ClipboardCheck, Dumbbell, Megaphone, Play, ScanLine, Sparkles, Stethoscope, Users } from "lucide-react";

import { CANT_COME_HREF, MY_TEAM_HREF } from "@/components/navigation/blocks-config";
import { BlockMeter, PageFrame, Row, RowList, Section, Tile, TileGrid, TileProgress, tileCols } from "@/components/ds";
import { Bone } from "@/components/ds/loading";
import { ENDED_STUDENT_LINE } from "@/lib/cohorts/ended";
import { HomeSaveLine } from "./home-save-line";
import { Today, type HomeV2Props } from "./home-v2";
import type { DateTile, OpdTile } from "./today-tiles";

/**
 * Student Today, Blocks. One look answers: when is my next OPD, when is my
 * next class, what do I learn next, how many cases are left. Presentational;
 * page.tsx loads and today-tiles.ts decides. One lime tile at most: Scan while
 * a class is open for it, otherwise Continue.
 *
 * Who sees what: a student with no clinic (lectures only, or not in a clinic
 * batch) sees no clinic tiles at all, not empty ones. An ended batch sees one
 * calm line and its certificates (Doubts is in its menu).
 */
export type HomeBlocksProps = Pick<HomeV2Props, "adminPreview" | "welcomeBack" | "dateLine" | "step" | "progress" | "allDone" | "goal" | "quests" | "upNext" | "tasksRow" | "sectionOff"> & {
  /** null: no clinic for this person. "failed": it exists but did not load. */
  clinic:
    | null
    | "failed"
    | {
        opd: OpdTile;
        nextClass: (DateTile & { title: string }) | null;
        scan: { title: string; open: boolean; out: boolean } | null;
        cases: { big: string; meta: string; done: number; required: number; papers: number } | null;
        team: { title: string; meta: string } | null;
        leavesLeft: number | null;
        /** The admin's note for today. */
        note: string | null;
        /** The OPD form is open and not answered. */
        form: { title: string; meta: string } | null;
        logsDue: number;
      };
  /**
   * Assignments slot, right under what is next: what is due, by when, submit
   * from there. Pass <Suspense fallback={null}><AssignmentsBlock profile={profile} /></Suspense>
   * (agent/slipping-today). It takes the place of the small Assignments tile.
   */
  assignments?: React.ReactNode;
  /** Updates slot: a Tile (UpdateTile), or nothing. */
  updates?: React.ReactNode;
  ended?: boolean;
  lecturesOnly?: boolean;
};

const UP_ICON = { lecture: Play, study: BookOpen, weak: Dumbbell, daily: Stethoscope } as const;
const line = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(". ") || undefined;

export function HomeBlocks({ adminPreview, welcomeBack, dateLine, step, progress, allDone, goal, quests, upNext, tasksRow, sectionOff, clinic, assignments, updates, ended = false, lecturesOnly = false }: HomeBlocksProps) {
  const c = clinic && clinic !== "failed" ? clinic : null;
  const scanNow = Boolean(c?.scan?.open);
  const main = allDone
    ? { label: "All caught up", title: "Try a case or a weak topic", href: lecturesOnly ? "/courses" : "/practise", meta: null }
    : { label: step.eyebrow, title: step.title, href: step.href, meta: step.meta };
  // Half-width tiles on a phone. An odd one out would leave a hole, so the last one takes the full row.
  const tasks = assignments ? null : tasksRow;
  const halves = [c?.cases, tasks, c?.form, c?.scan && !scanNow, c?.team, updates, c, clinic === "failed", ended || lecturesOnly].filter(Boolean).length;
  const last = halves % 2 ? 2 : 1;
  const big = [c?.opd, scanNow, true, c?.nextClass].filter(Boolean).length;
  const pct = !allDone && progress && progress.pct > 0 ? progress : null;
  return (
    <PageFrame area="home" className="gap-6 md:gap-8">
      <header className="flex min-w-0 flex-col gap-1">
        {adminPreview ? (
          <p className="flex items-center gap-2 type-small text-muted-foreground">
            <Sparkles className="size-4 shrink-0" aria-hidden /> You are seeing what students see.
          </p>
        ) : null}
        <h1 className="type-h1">Today</h1>
        <p className="type-body text-muted-foreground type-num">{welcomeBack ? dateLine : `Welcome to VIBHA. ${dateLine}`}</p>
        {sectionOff ? (
          <p role="status" className="type-small font-semibold">
            That section is not open for you. Ask the VIBHA team if you need it.
          </p>
        ) : null}
        {ended ? (
          <p data-batch-ended className="type-body [overflow-wrap:anywhere]">
            {ENDED_STUDENT_LINE}
          </p>
        ) : null}
        {c?.note ? <p className="mt-1 rounded-[var(--ds-radius)] bg-[var(--tile-wash)] px-4 py-3 type-small [overflow-wrap:anywhere]">{c.note}</p> : null}
      </header>

      <TileGrid label="Next" className={big === 3 ? "lg:grid-cols-6!" : big === 1 ? "lg:grid-cols-2!" : undefined}>
        {c?.opd?.kind === "day" ? (
          <Tile tone="blue" size={2} art="opd" href="/opd" icon={<Stethoscope />} label="Next OPD" aside={c.opd.time} big={c.opd.big} meta={line(c.opd.now ? null : c.opd.day, c.opd.line)} />
        ) : c?.opd ? (
          <Tile tone="blue" size={2} art="opd" href="/opd" icon={<Stethoscope />} label="OPD" title={c.opd.title} meta={c.opd.meta} />
        ) : null}

        {c?.scan && scanNow ? <Tile tone="lime" size={2} art="scan" href="/attendance/scan" icon={<ScanLine />} label={c.scan.out ? "Scan out" : "Scan in"} title={c.scan.title} meta="Scan the code at the class" /> : null}

        <Tile tone={scanNow ? "wash" : "lime"} size={2} art={allDone ? "done" : "play"} href={main.href} icon={<Play />} label={main.label} aside={pct ? `${pct.pct}%` : undefined} title={main.title} meta={main.meta}>
          {pct ? <TileProgress pct={pct.pct} label={pct.label} /> : null}
        </Tile>

        {c?.nextClass ? <Tile tone="wash" size={2} art="class" href="/schedule" icon={<CalendarDays />} label="Next class" aside={c.nextClass.time} big={c.nextClass.big} meta={line(c.nextClass.now ? null : c.nextClass.day, c.nextClass.title, c.nextClass.line)} /> : null}

      </TileGrid>

      {assignments}

      {halves ? <TileGrid label="More for today" className={tileCols(halves)}>
        {c?.cases ? (
          <Tile
            href={c.cases.papers ? "/opd?view=papers" : "/opd"}
            label="My cases"
            big={c.cases.big}
            meta={c.cases.papers ? `${c.cases.papers} ${c.cases.papers === 1 ? "PDF" : "PDFs"} to upload` : c.logsDue ? `${c.logsDue} ${c.logsDue === 1 ? "visit needs" : "visits need"} a count` : c.cases.meta}
          >
            <BlockMeter done={c.cases.done} total={c.cases.required} />
          </Tile>
        ) : null}

        {tasks ? <Tile size={c || clinic === "failed" || ended || lecturesOnly ? 1 : last} href={tasks.href} icon={<ClipboardCheck />} label="Assignments" title={tasks.meta} /> : null}
        {c?.form ? <Tile tone="wash" href="/opd?view=availability" icon={<ClipboardCheck />} label="OPD form" title={c.form.title} meta={c.form.meta} /> : null}
        {c?.scan && !scanNow ? <Tile href="/attendance/scan" icon={<ScanLine />} label="Scan" title={c.scan.title} meta="Opens 30 minutes before" /> : null}
        {c?.team ? <Tile href={MY_TEAM_HREF} icon={<Users />} label="My team" title={c.team.title} meta={c.team.meta} /> : null}
        {updates}
        {c ? <Tile size={last} href={CANT_COME_HREF} icon={<CalendarX2 />} label="Something came up?" title="I can't come" meta={c.leavesLeft !== null ? `${c.leavesLeft} ${c.leavesLeft === 1 ? "leave" : "leaves"} left` : undefined} /> : null}
        {clinic === "failed" ? <Tile size={ended || lecturesOnly ? 1 : last} href="/clinic" icon={<CalendarDays />} label="Clinic" title="Did not load" meta="Tap to try again" /> : null}

        {ended || lecturesOnly ? <Tile size={last} href="/achievements" icon={<Award />} label="Certificates" title="See what you earned" /> : null}
      </TileGrid> : null}

      <HomeSaveLine />

      {goal || upNext.length ? (
        <div className="grid min-w-0 gap-8 lg:grid-cols-2 lg:gap-12">
          {goal ? (
            <Section id="today" title="Daily goal">
              <div className="border-y border-[var(--ds-hairline)]">
                <Today goal={goal} quests={quests} />
              </div>
            </Section>
          ) : null}
          {upNext.length ? (
            <Section id="up-next" title="Up next">
              <RowList>
                {upNext.map((r) => {
                  const Icon = UP_ICON[r.kind];
                  return <Row key={r.kind} href={r.href} icon={<Icon />} title={r.title} meta={r.meta} />;
                })}
              </RowList>
            </Section>
          ) : null}
        </div>
      ) : null}
    </PageFrame>
  );
}

/** One update, in at most three lines: the team lead's newest, or the newest change to my OPD days. */
export function UpdateTile({ href, text, label = "Updates" }: { href: string; text: string; label?: string }) {
  return <Tile href={href} icon={<Megaphone />} label={label} title={<span className="line-clamp-3 text-base leading-snug">{text}</span>} />;
}

/** Today while its data comes: the same grid, so nothing jumps. */
export function HomeBlocksSkeleton() {
  return (
    <div role="status" aria-label="Loading" aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-5xl flex-col gap-6 px-1 sm:px-0 md:gap-8">
      <div aria-hidden className="flex flex-col gap-3">
        <Bone className="h-8 w-32" />
        <Bone className="h-4 w-28" />
      </div>
      <div aria-hidden className="ds-tiles ds-tiles-still">
        {[2, 2, 2, 1, 1].map((n, i) => (
          <div key={i} data-size={n} className="ds-tile-cell">
            <div className="ds-tile">
              <Bone className="h-4 w-20" />
              <Bone className="h-8 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
