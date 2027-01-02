import { SochHello } from "@/components/soch";
import * as React from "react";
import { Award, BookOpen, CalendarDays, CalendarX2, ClipboardCheck, Dumbbell, Megaphone, MessageSquareWarning, PhoneCall, Play, ScanLine, Sparkles, Stethoscope, Users } from "lucide-react";

import { CANT_COME_HREF, MY_CASES_HREF, MY_TEAM_HREF } from "@/components/navigation/blocks-config";
import { BlockMeter, PageFrame, Row, RowList, Section, Tile, TileBones, TileGrid, TileProgress, tileCols } from "@/components/ds";
import { OpdDayCard, type OpdDayData } from "@/components/clinic/opd-day-card";
import { ENDED_STUDENT_LINE } from "@/lib/cohorts/ended";
import { HELP_WORDS } from "@/lib/calls/words";
import { cn } from "@/lib/utils";
import { HomeSaveLine } from "./home-save-line";
import { Today, type HomeV2Props } from "./home-v2";
import { toSendLine, type ClassTile, type OpdTile } from "./today-tiles";

/**
 * Student Today, Blocks. One look answers: when is my next OPD, when is my
 * next class, what do I learn next, how many cases are left. Presentational;
 * page.tsx loads and today-tiles.ts decides. One lime action at most: Scan while
 * a class is open for it, then Send cases on the OPD day card, otherwise Continue.
 *
 * Who sees what: a student with no clinic (lectures only, or not in a clinic
 * batch) sees no clinic tiles at all, not empty ones. An ended batch sees one
 * calm line and its certificates (Doubts is in its menu).
 */
export type HomeBlocksProps = Pick<HomeV2Props, "adminPreview" | "welcomeBack" | "dateLine" | "step" | "progress" | "allDone" | "goal" | "upNext" | "tasksRow" | "sectionOff"> & {
  /** null: no clinic for this person. "failed": it exists but did not load. */
  clinic:
    | null
    | "failed"
    | {
        /** The OPD day card: the day that matters now and its one button. Without a day, `opd` says why in words. */
        day?: OpdDayData | null;
        opd: OpdTile;
        nextClass: ClassTile | null;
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
   * from there. Something that comes late keeps its own place free, or it would push the tiles down. It takes the place of the small Assignments tile.
   */
  assignments?: React.ReactNode;
  /** The newest class they missed this week: one row (MissedRow), or nothing. */
  missed?: React.ReactNode;
  /** Updates slot: a Tile (UpdateTile), or nothing. */
  updates?: React.ReactNode;
  /** My lead's newest message: a Tile (UpdateTile), or nothing. */
  teamUpdate?: React.ReactNode;
  /** Book a call and Report a problem. `call`: when my call is, in words, or null. `open`: calls are taken now. Left out before calls are switched on. */
  help?: { open: boolean; call: string | null } | null;
  ended?: boolean;
  lecturesOnly?: boolean;
};

const UP_ICON = { lecture: Play, study: BookOpen, weak: Dumbbell, daily: Stethoscope } as const;
const line = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(". ") || undefined;

export function HomeBlocks({ adminPreview, welcomeBack, dateLine, step, progress, allDone, goal, upNext, tasksRow, sectionOff, clinic, missed, assignments, updates, teamUpdate, help, ended = false, lecturesOnly = false }: HomeBlocksProps) {
  const c = clinic && clinic !== "failed" ? clinic : null;
  const scanNow = Boolean(c?.scan?.open);
  const main = allDone
    ? { label: "All caught up", title: "Try a case or a weak topic", href: lecturesOnly ? "/courses" : "/practise", meta: null }
    : { label: step.eyebrow, title: step.title, href: step.href, meta: step.meta };
  const tasks = assignments ? null : tasksRow;
  const pct = !allDone && progress && progress.pct > 0 ? progress : null;

  // What is next. A day at the OPD or a class that is TODAY is the big tile on
  // its own and the other date steps down; otherwise the two dates stand side by side.
  // The OPD day card always leads, full width; its Send is the lime button while cases are owed, and Continue steps back.
  const day = c?.day ?? null;
  const sendNow = !scanNow && (day?.moment === "send" || day?.moment === "back");
  const opdTile = day ? null : (c?.opd ?? null);
  const opdToday = opdTile?.kind === "day" && opdTile.now;
  const classToday = Boolean(c?.nextClass?.now);
  // The class being scanned is not named twice.
  const nextClass = c?.nextClass && !(scanNow && classToday && c.nextClass.title === c.scan?.title) ? c.nextClass : null;
  const hero = scanNow ? null : opdToday ? "opd" : classToday && nextClass ? "class" : null;
  const both = Boolean(opdTile) && Boolean(nextClass);
  const down = scanNow || Boolean(day) || hero !== null; // the other date goes to the second grid
  const opdOnTop = Boolean(opdTile) && (!down || hero === "opd");
  const classOnTop = Boolean(nextClass) && (!down || hero === "class");
  const dateSize = !down && both ? 1 : 2;
  const opdTileNode = opdTile ? <DateTileBlock key="opd" tone="blue" art="opd" href="/opd" icon={<Stethoscope />} label="Next OPD" size={opdOnTop ? dateSize : 1} t={opdTile} /> : null;
  const classTileNode = nextClass ? <DateTileBlock key="class" tone={hero === "class" && !day ? "blue" : "wash"} art="class" href={nextClass.href} icon={<CalendarDays />} label="Next class" size={classOnTop ? dateSize : 1} t={{ kind: "day", ...nextClass, line: nextClass.title }} /> : null;
  const topCells = (day ? 2 : 0) + (opdOnTop ? dateSize : 0) + (classOnTop ? dateSize : 0) + (scanNow ? 2 : 0) + 2;

  // Half-width tiles on a phone. An odd one out would leave a hole, so the last one takes the full row.
  const halves = [opdTile && !opdOnTop, nextClass && !classOnTop, c?.cases, tasks, c?.form, c?.scan && !scanNow, c?.team, c, clinic === "failed", ended || lecturesOnly].filter(Boolean).length;
  const last = halves % 2 ? 2 : 1;
  const restCells = halves + (last - 1) + (updates ? 2 : 0) + (teamUpdate ? 2 : 0) + (help ? 2 : 0);
  // The first row is what is read at a glance (a date that stepped down, my cases, assignments); a message comes under it.
  const more = React.Children.toArray([
    opdOnTop ? null : opdTileNode,
    classOnTop ? null : classTileNode,
    c?.cases ? (
      <Tile key="cases"
        href={MY_CASES_HREF}
        label="My cases"
        big={c.cases.big}
        meta={toSendLine(c.logsDue, c.cases.papers) ?? c.cases.meta}
      >
        <BlockMeter done={c.cases.done} total={c.cases.required} />
      </Tile>
    ) : null,
    tasks ? <Tile key="tasks" size={c || clinic === "failed" || ended || lecturesOnly ? 1 : last} href={tasks.href} icon={<ClipboardCheck />} label="Tasks" title={tasks.meta} /> : null,
    c?.form ? <Tile key="form" tone="wash" href="/opd?view=availability" icon={<ClipboardCheck />} label="My OPD answers" title={c.form.title} meta={c.form.meta} /> : null,
    c?.scan && !scanNow ? <Tile key="scan" href="/attendance/scan" icon={<ScanLine />} label="Scan" title={c.scan.title} meta="Opens 30 minutes before" /> : null,
    c?.team ? <Tile key="team" href={MY_TEAM_HREF} icon={<Users />} label="My team" title={c.team.title} meta={c.team.meta} /> : null,
    c ? <Tile key="cant" size={last} art={last === 2 ? "away" : undefined} href={CANT_COME_HREF} prefetch={false} icon={<CalendarX2 />} label={c.leavesLeft !== null ? "Leave" : undefined} title={c.leavesLeft !== null ? `${c.leavesLeft} ${c.leavesLeft === 1 ? "leave" : "leaves"} left` : "Leave"} /> : null,
    clinic === "failed" ? <Tile key="failed" size={ended || lecturesOnly ? 1 : last} href="/clinic" icon={<Stethoscope />} label="Clinic" title="Did not load" meta="Try again" /> : null,
    ended || lecturesOnly ? <Tile key="certs" size={last} href="/achievements" icon={<Award />} label="Certificates" title="See what you earned" /> : null,
    help && (help.open || help.call) ? <Tile key="call" href={help.call ? "/calls" : "/calls?open=call"} prefetch={false} icon={<PhoneCall />} label={help.call ? "Your call" : undefined} title={help.call ?? HELP_WORDS.book} meta={help.call ? undefined : HELP_WORDS.bookMeta} /> : null,
    help ? <Tile key="problem" size={help.open || help.call ? 1 : 2} href="/calls?open=problem" prefetch={false} icon={<MessageSquareWarning />} title={HELP_WORDS.problem} meta={HELP_WORDS.problemMeta} /> : null,
  ]);
  // One tile alone would be a wide box with a few words in it: it is a row.
  const alone = halves === 1 && !c && !updates && !teamUpdate && !help;
  const aloneRow = tasks ? (
    <Row href={tasks.href} icon={<ClipboardCheck />} title="Tasks" meta={tasks.meta} />
  ) : clinic === "failed" ? (
    <Row href="/clinic" icon={<Stethoscope />} title="Clinic" meta="Did not load. Try again" />
  ) : (
    <Row href="/achievements" icon={<Award />} title="Certificates" meta="See what you earned" />
  );
  return (
    <PageFrame area="home" width="hub" className="gap-6 md:gap-8">
      <header className="flex min-w-0 flex-col gap-1">
        {adminPreview ? (
          <p className="flex items-center gap-2 type-small text-muted-foreground">
            <Sparkles className="size-4 shrink-0" aria-hidden /> You are seeing what students see.
          </p>
        ) : null}
        <h1 className="type-h1">Today</h1>
        <p className="type-body text-muted-foreground type-num">{welcomeBack ? dateLine : `Welcome to VIBHA. ${dateLine}`}</p>
        {!welcomeBack && !ended && step.kind === "lecture" ? <SochHello /> : null}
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

      <TileGrid label="Next" className={topCells % 4 ? "lg:grid-cols-2!" : undefined}>
        {c?.scan && scanNow ? <Tile tone="lime" size={2} art="scan" href="/attendance/scan" icon={<ScanLine />} label={c.scan.out ? "Scan out" : "Scan in"} title={c.scan.title} meta="Scan the code at the class" /> : null}
        {day ? <OpdDayCard d={day} href="/opd" /> : null}
        {opdOnTop ? opdTileNode : null}
        {classOnTop ? classTileNode : null}
        <Tile tone={scanNow || sendNow ? "wash" : "lime"} size={2} art={allDone ? "done" : "play"} href={main.href} label={main.label} title={main.title} meta={main.meta || pct ? <>{main.meta}{pct ? <span className="block">{pct.label}: {pct.pct}%</span> : null}</> : undefined}>
          {pct ? <TileProgress pct={pct.pct} label={pct.label} /> : null}
        </Tile>
      </TileGrid>

      {missed}

      {assignments}

      {alone ? <RowList>{aloneRow}</RowList> : restCells ? <TileGrid label="More for today" className={cn("ds-tiles-dense", (updates || teamUpdate) && halves === 3 ? "lg:grid-cols-2!" : tileCols(restCells))}>
        {more.slice(0, 2)}
        {updates}
        {teamUpdate}
        {more.slice(2)}
      </TileGrid> : null}

      <HomeSaveLine />

      {goal || upNext.length ? (
        <div className="grid min-w-0 gap-8 lg:grid-cols-2 lg:gap-12">
          {goal ? (
            <Section id="today" title="Daily goal">
              <div className="border-y border-[var(--ds-hairline)]">
                <Today goal={goal} />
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

/** One date: the day big, then when. On the wide tile the team or the class name too. */
export function DateTileBlock({ t, size, label, ...tile }: { t: Exclude<OpdTile, null>; size: 1 | 2; label: string; tone: "blue" | "wash"; art: "opd" | "class"; href: string; icon: React.ReactNode }) {
  // Half a phone has room for the words only: no picture there.
  const { art, ...rest } = tile;
  const base = { ...rest, size, art: size === 2 ? art : undefined };
  if (t.kind === "words") return <Tile {...base} label="OPD" title={t.title} meta={t.meta} />;
  return (
    <Tile
      {...base}
      label={label}
      big={t.big}
      meta={
        <>
          {t.now ? t.time : t.day}
          {t.now ? null : <span className="block">{t.time}</span>}
          {(size === 2 || label === "Next class") && t.line ? <span className="block">{t.line}</span> : null}
        </>
      }
    />
  );
}

/** One update, in at most three lines: the team lead's newest, or the newest change to my OPD days. */
export function UpdateTile({ href, text, label = "Updates" }: { href: string; text: string; label?: string }) {
  return <Tile tone="wash" size={2} href={href} icon={<Megaphone />} label={label} title={<span className="line-clamp-3 text-base leading-snug">{text}</span>} />;
}

/** Today while its data comes: the title is known, and the tiles keep their places, so nothing jumps. */
export function HomeBlocksSkeleton() {
  return (
    <div role="status" aria-label="Loading" aria-busy="true" className="mx-auto flex w-full min-w-0 max-w-5xl min-[100rem]:max-w-[75rem] flex-col gap-6 px-1 sm:px-0 md:gap-8">
      <div aria-hidden className="flex flex-col gap-1">
        <p className="type-h1">Today</p>
        <span className="ds-tile-bone my-1 w-28" />
      </div>
      <TileBones sizes={[1, 1, 2]} />
      <TileBones sizes={[1, 1, 1, 1]} />
    </div>
  );
}
