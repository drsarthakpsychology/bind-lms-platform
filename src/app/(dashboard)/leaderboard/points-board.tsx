"use client";

import * as React from "react";
import { SochSpot, useSochHere } from "@/components/soch";
import { sochLines, sochStreakPlace } from "@/lib/soch/places";
import { Check, ChevronRight, Crown, Eye, Moon, TrendingUp, Trophy, Users } from "lucide-react";
import { CountUp, Row, RowList, Section, TabRow, Tile, TileGrid, TileProgress } from "@/components/ds";
import { SheetRow } from "@/components/ds/sheet";
import { SwitchRow } from "@/components/v2me/switch-row";
import type { PointsBoard, PointsRow } from "@/lib/app-api/contract-practise-admin";
import { parseLook } from "@/lib/leagues/shop";
import { cn } from "@/lib/utils";
import { showMyName } from "./actions";

/**
 * The leaderboard (Blocks). Mine first: points this week, all time, days in a
 * row. Then one board with three tabs. The first three stand on towers, one
 * block for every ten points, so the towers grow through the week. After them
 * only me and the people beside me. All three tabs come with the page, so a
 * tab answers at once.
 */
export function PointsBoardView({ data }: { data: PointsBoard }) {
  const [tab, setTab] = React.useState<PointsBoard["boards"][number]["id"]>("week");
  const board = data.boards.find((b) => b.id === tab) ?? data.boards[0];
  return (
    <>
      <div className="flex min-w-0 flex-col gap-3">
        <TileGrid label="My points" className="lg:grid-cols-4!">
          <Tile tone="blue" label="This week" big={String(data.me.week)} meta={`of ${data.me.weekMax}`}>
            <TileProgress pct={(data.me.week / data.me.weekMax) * 100} />
          </Tile>
          <Tile label="All time" big={String(data.me.allTime)} meta="every week added up" />
          <StreakTile s={data.streak} />
        </TileGrid>
        <HowPointsWork me={data.me} notes={data.notes} />
      </div>

      {board ? (
        <section aria-label="Leaderboard" className="flex min-w-0 flex-col gap-5">
          <TabRow label="Leaderboards" tabs={data.boards.map((b) => ({ id: b.id, label: b.name }))} current={board.id} onSelect={setTab} />
          <div key={board.id} role="tabpanel" aria-label={board.name} className="flex min-w-0 flex-col gap-5">
            <p className="max-w-[60ch] type-small text-muted-foreground">{board.about}</p>
            {board.rows.length ? <BoardRows rows={board.rows} unit={board.id === "improved" ? "%" : ""} /> : <EmptyBoard text={board.empty} />}
            {board.line ? <p className="max-w-[60ch] type-body font-semibold [overflow-wrap:anywhere]">{board.line}</p> : null}
          </div>
        </section>
      ) : (
        <p className="max-w-[60ch] type-body">{data.batch ? "The leaderboard opens when more students join your batch." : "The leaderboard is for running batches. Your own points and days still count here."}</p>
      )}

      {data.winners.length ? (
        <Section id="winners" title="Last week's winners">
          <RowList>
            {data.winners.map((w) => {
              const Icon = w.id === "week" ? Crown : w.id === "improved" ? TrendingUp : Users;
              return <Row key={w.id} icon={<Icon />} title={w.names.join(", ")} meta={w.label} />;
            })}
          </RowList>
        </Section>
      ) : null}

      {data.me.canHide && data.batch ? (
        <Section id="more" title="More">
          <NameSwitch hidden={data.me.hidden} />
        </Section>
      ) : null}
    </>
  );
}

const DAY = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const SAY = { done: "done", rest: "rest day", missed: "missed", today: "today", later: "to come" } as const;

/** Days in a row, and this week as seven blocks. One missed day a week is a rest day, so it never looks like a failure. */
function StreakTile({ s }: { s: PointsBoard["streak"] }) {
  const line = s.days === 0 ? "Study, a class or an OPD day starts it." : s.todayDone ? "Today is done." : s.restLeft ? "Today is still open. One rest day a week is free." : "Today is still open.";
  const place = sochStreakPlace(s);
  const soch = useSochHere() ? place : null;
  return (
    <Tile tone="wash" size={2} label="Days in a row" big={String(s.days)} meta={soch === "rest" ? sochLines("rest")[0] : line} aside={soch ? <SochSpot place={soch} size={84} /> : undefined}>
      <span className="mt-2 grid grid-cols-7 gap-1.5">
        {s.week.map((d, i) => (
          <span key={d.day} className="flex min-w-0 flex-col items-center gap-1">
            <span
              data-on={d.state === "done" ? "" : undefined}
              style={{ ["--b" as string]: i }}
              className={cn(
                "grid h-8 w-full max-w-12 place-items-center rounded-md",
                d.state === "done" && "bg-(--tile-blue,var(--brand)) text-(--tile-on-blue,var(--brand-foreground)) motion-safe:[animation:look-block_420ms_var(--look-spring)_calc(260ms+var(--b)*45ms)_backwards]",
                d.state === "rest" && "bg-background text-link",
                d.state === "today" && "bg-background outline-2 -outline-offset-2 outline-link",
                (d.state === "missed" || d.state === "later") && "bg-(--ds-track,var(--ds-hairline))",
              )}
            >
              {d.state === "done" ? <Check className="size-4" strokeWidth={3} aria-hidden /> : d.state === "rest" ? <Moon className="size-4" aria-hidden /> : null}
            </span>
            <span aria-hidden className={cn("type-caption", d.state === "today" ? "font-bold" : "text-muted-foreground")}>
              {DAY[i][0]}
            </span>
            <span className="sr-only">{`${DAY[i]}: ${SAY[d.state]}`}</span>
          </span>
        ))}
      </span>
    </Tile>
  );
}

function HowPointsWork({ me, notes }: { me: PointsBoard["me"]; notes: string[] }) {
  return (
    <SheetRow
      title="How points work"
      trigger={
        <>
          <span className="min-w-0 flex-1 type-body font-semibold">How points work</span>
          <ChevronRight className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        </>
      }
    >
      <ul className="flex min-w-0 flex-col gap-5 pb-4">
        {me.parts.map((p) => (
          <li key={p.key} className="flex min-w-0 flex-col gap-1">
            <span className="flex min-w-0 items-baseline justify-between gap-3">
              <span className="min-w-0 type-body font-semibold">{p.title}</span>
              <span className="shrink-0 type-small type-num">
                <b className="type-body font-bold">{p.points}</b> of {p.max}
              </span>
            </span>
            <span className="type-small text-muted-foreground">{p.line}</span>
            <TileProgress pct={(p.points / p.max) * 100} />
          </li>
        ))}
      </ul>
      <ul className="flex flex-col gap-1 border-t border-[var(--ds-hairline)] pt-4 type-small">
        {notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </SheetRow>
  );
}

const placeWord = (n: number) => (n === 1 ? "1st" : n === 2 ? "2nd" : n === 3 ? "3rd" : `${n}th`);

function BoardRows({ rows, unit }: { rows: PointsRow[]; unit: string }) {
  const first = rows.slice(0, 3).filter((r) => r.rank !== null && r.rank <= 3);
  const rest = rows.slice(first.length);
  // Second, first, third, as on a podium. Read aloud in their real order (the list below is what screen readers get).
  const steps = [first[1], first[0], first[2]].filter(Boolean);
  return (
    <div className="flex min-w-0 flex-col gap-4">
      <ol className="sr-only">
        {first.map((r, i) => (
          <li key={i}>{`${placeWord(r.rank!)}: ${r.name}${r.me ? " (you)" : ""}, ${r.points}${unit || " points"}`}</li>
        ))}
      </ol>
      <div aria-hidden className="grid max-w-xl grid-cols-3 items-end gap-3">
        {steps.map((r, i) => (
          <Tower key={i} r={r} unit={unit} i={i} />
        ))}
      </div>
      {rest.length ? (
        <ol data-ds-list className="flex min-w-0 max-w-xl flex-col gap-1.5">
          {rest.map((r, i) => (
            <React.Fragment key={i}>
              {r.gap ? (
                <li aria-hidden className="flex justify-center gap-1 py-1">
                  {[0, 1, 2].map((d) => (
                    <span key={d} className="size-1.5 rounded-[2px] bg-(--ds-track,var(--ds-hairline))" />
                  ))}
                </li>
              ) : null}
              <Line r={r} unit={unit} />
            </React.Fragment>
          ))}
        </ol>
      ) : null}
    </div>
  );
}

/** One of the first three on a tower: one block for every ten points, landing from the bottom up. */
function Tower({ r, unit, i }: { r: PointsRow; unit: string; i: number }) {
  const blocks = Math.max(1, Math.min(10, Math.round(r.points / 10)));
  const top = r.rank === 1;
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <span className={cn("font-extrabold tracking-tight type-num", top ? "text-4xl" : "text-2xl")}>
        <CountUp value={Number.isInteger(r.points) ? r.points : String(r.points)} />
        {unit}
      </span>
      <span className="flex w-full flex-col-reverse gap-[3px]">
        {Array.from({ length: blocks }, (_, b) => (
          <span
            key={b}
            style={{ ["--b" as string]: b + i * 2 }}
            className={cn("h-3.5 w-full rounded-[4px] motion-safe:[animation:look-block_420ms_var(--look-spring)_calc(120ms+var(--b)*45ms)_backwards]", top ? "bg-(--tile-blue,var(--brand))" : "bg-[color-mix(in_srgb,var(--tile-blue,var(--brand))_45%,var(--background))]")}
          />
        ))}
      </span>
      <span className="flex min-w-0 max-w-full flex-col">
        <span className={cn("type-body [overflow-wrap:anywhere]", r.me ? "font-extrabold text-link" : "font-semibold", frameClass(r.look))}>{r.me ? "You" : r.name}</span>
        <span className="type-caption text-muted-foreground">{r.note ?? placeWord(r.rank!)}</span>
      </span>
    </div>
  );
}

/** Name frames chosen before the shop closed: an edge round the name. */
function frameClass(look: string | undefined): string | false {
  const { frame } = parseLook(look);
  return frame ? cn("rounded-md px-1.5 outline-2 outline-offset-1", frame === "frame-blue" ? "outline-link" : frame === "frame-lime" ? "outline-primary" : "outline-foreground outline-double outline-4") : false;
}

function Line({ r, unit }: { r: PointsRow; unit: string }) {
  return (
    <li aria-current={r.me ? "true" : undefined} className={cn("flex min-h-14 min-w-0 items-center gap-3 rounded-(--ds-radius) px-4 py-2", r.me ? "bg-(--tile-blue,var(--brand)) text-(--tile-on-blue,var(--brand-foreground))" : "bg-(--tile-plain,var(--ds-tint))")}>
      {r.rank !== null ? <span className="w-8 shrink-0 type-body font-extrabold type-num">{r.rank}</span> : null}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className={cn("w-fit max-w-full type-body [overflow-wrap:anywhere]", r.me ? "font-extrabold" : "font-semibold", frameClass(r.look))}>{r.me ? `${r.name} (you)` : r.name}</span>
        {r.note ? <span className="type-caption opacity-85">{r.note}</span> : null}
      </span>
      <span className="shrink-0 type-body font-extrabold type-num">
        {r.points}
        {unit}
      </span>
    </li>
  );
}

/** Before anyone has points: three empty places, waiting. */
function EmptyBoard({ text }: { text: string }) {
  return (
    <div className="flex min-w-0 max-w-xl flex-col gap-4">
      <div aria-hidden className="grid grid-cols-3 items-end gap-3">
        {[2, 3, 1].map((n) => (
          <span key={n} className="flex flex-col gap-[3px]">
            {Array.from({ length: n }, (_, b) => (
              <span key={b} className="h-3.5 rounded-[4px] bg-(--ds-track,var(--ds-hairline))" />
            ))}
          </span>
        ))}
      </div>
      <p className="flex items-start gap-3 type-body">
        <Trophy className="mt-0.5 size-5 shrink-0 text-link" aria-hidden /> {text}
      </p>
    </div>
  );
}

/** "Show my name". Moves at once; goes back with a line if it was not saved. */
function NameSwitch({ hidden }: { hidden: boolean }) {
  const [shown, setShown] = React.useState(!hidden);
  const [error, setError] = React.useState<string | null>(null);
  const change = async (on: boolean) => {
    setShown(on);
    setError(null);
    const ok = await showMyName(on).catch(() => false);
    if (!ok) {
      setShown(!on);
      setError("Not saved. Check your connection and try again.");
    }
  };
  return (
    <div>
      <ul className="flex min-w-0 flex-col border-y border-[var(--ds-hairline)]">
        <SwitchRow icon={<Eye />} title="Show my name" meta={shown ? "Your batch sees your first name and initial" : 'Your batch sees "A classmate"'} checked={shown} onChange={(on) => void change(on)} />
      </ul>
      <p aria-live="polite" className="type-small text-status-alert-fg">
        {error}
      </p>
    </div>
  );
}
