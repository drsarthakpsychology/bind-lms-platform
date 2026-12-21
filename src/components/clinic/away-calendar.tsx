"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { addSpan, awayDates, awayItems, AWAY_WORDS, bandAt, calMonths, countWords, removeMark, spanAt, spanWords, toggleDay, type AwayDraft, type AwayItem, type AwayMode, type CalWords } from "./away-cal";

/**
 * Dates you cannot come: the one calendar students mark days away on (same
 * rules as the app, in ./away-cal).
 *
 * A two-option switch above it: "One day at a time" (tap a day, tap again to
 * undo) or "Several days in a row" (tap the first day, then the last, and the
 * whole stretch shows as one band). Both mix freely. Only `open` dates can be
 * tapped; Sundays and other days are greyed. One month at a time with arrows.
 * Under it: the list of what is marked, each with a remove button, and a count.
 *
 * Reused for Ask for leave: `words` swaps the help lines, `summary` replaces
 * the count line, `itemNote` adds a small line under each picked day or stretch.
 *
 * Motion: press feedback (ds-press) and a 180ms colour fill; nothing moves
 * with reduced motion.
 */

/**
 * The bar a form's Save sits in under the calendar: it stays at the bottom of
 * the screen (above the phone tab bar) while the form is longer than the
 * screen, so Save is always in reach without scrolling.
 */
export const SAVE_BAR = "sticky bottom-[var(--nav-h,0px)] z-10 -mx-1 flex min-w-0 flex-col gap-2 border-t border-[var(--ds-hairline)] bg-background px-1 py-3";

const HEAD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

let keyN = 0;
const newKey = () => `new:${Date.now().toString(36)}${(keyN++).toString(36)}`;

export function AwayCalendar({
  open,
  value,
  onChange,
  today,
  limit,
  onLimit,
  disabled = false,
  label = AWAY_WORDS.title,
  idPrefix = "away",
  words = AWAY_WORDS,
  summary,
  itemNote,
}: {
  open: readonly string[];
  value: AwayDraft;
  onChange: (next: AwayDraft) => void;
  today: string;
  /** The most OPD days that can be marked in all. */
  limit?: number;
  /** Called instead of the calendar's own line when the limit is hit. */
  onLimit?: () => void;
  disabled?: boolean;
  label?: string;
  idPrefix?: string;
  words?: CalWords;
  /** Replaces the count line under the calendar. */
  summary?: React.ReactNode;
  /** A small line under a marked day or stretch. */
  itemNote?: (item: AwayItem) => string | null;
}) {
  const can = React.useMemo(() => new Set(open), [open]);
  const months = React.useMemo(() => (open.length ? calMonths(open[0]!, open[open.length - 1]!) : []), [open]);
  const [mode, setMode] = React.useState<AwayMode>("day");
  const [first, setFirst] = React.useState<string | null>(null);
  const [note, setNote] = React.useState<string | null>(null);
  const [page, setPage] = React.useState(0);
  const mi = Math.min(page, Math.max(0, months.length - 1));
  const month = months[mi];

  const commit = (next: AwayDraft) => {
    if (limit !== undefined && awayDates(next, open).length > limit) {
      if (onLimit) {
        setNote(null);
        onLimit();
      } else setNote(AWAY_WORDS.limit(limit));
      return;
    }
    setNote(null);
    onChange(next);
  };
  const tap = (d: string) => {
    if (mode === "day") {
      const r = toggleDay(value, d);
      if (r.inSpan) return setNote(words.inSpan(spanWords(r.inSpan.from, r.inSpan.to)));
      return commit(r.draft);
    }
    if (!first) {
      setNote(null);
      return setFirst(d);
    }
    const r = addSpan(value, first, d, newKey());
    setFirst(null);
    if (r.clash) return setNote(AWAY_WORDS.clash(spanWords(r.clash.from, r.clash.to)));
    commit(r.draft);
  };
  const pickMode = (m: AwayMode) => {
    setMode(m);
    setFirst(null);
    setNote(null);
  };

  if (!month) return <p className="type-small text-muted-foreground" data-testid={`${idPrefix}-none`}>{words.none}</p>;
  const items = awayItems(value).filter((it) => it.span || can.has(it.from));
  const count = awayDates(value, open).length;
  const help = mode === "span" ? (first ? words.spanLast : words.spanFirst) : words.help;

  return (
    <div className="flex min-w-0 max-w-md flex-col gap-3" data-testid={`${idPrefix}-cal`}>
      <div role="radiogroup" aria-label={label} className="grid grid-cols-2 gap-1 rounded-[calc(var(--ds-radius)+3px)] border-[1.5px] border-[var(--ds-card-line)] p-[3px]">
        {(["day", "span"] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={mode === m}
            disabled={disabled}
            onClick={() => pickMode(m)}
            className={cn(
              "ds-press min-h-11 rounded-[var(--ds-radius)] px-2 text-center type-small font-semibold outline-hidden transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60",
              mode === m ? "bg-foreground text-background" : "text-foreground hover:bg-[var(--ds-tint)]",
            )}
          >
            {m === "day" ? AWAY_WORDS.modeDay : AWAY_WORDS.modeSpan}
          </button>
        ))}
      </div>
      <p aria-live="polite" className="type-small text-muted-foreground" data-testid={`${idPrefix}-help`}>
        {help}
      </p>

      <div className="flex min-w-0 items-center gap-2">
        {months.length > 1 ? (
          <button type="button" aria-label={AWAY_WORDS.prev} disabled={mi === 0} onClick={() => setPage(mi - 1)} className="ds-press inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[var(--ds-card-line)] outline-hidden hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35">
            <Chevron left />
          </button>
        ) : null}
        <p className="min-w-0 flex-1 text-center type-body font-semibold" aria-live="polite" data-testid={`${idPrefix}-month`}>
          {month.title}
        </p>
        {months.length > 1 ? (
          <button type="button" aria-label={AWAY_WORDS.next} disabled={mi >= months.length - 1} onClick={() => setPage(mi + 1)} className="ds-press inline-flex size-11 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[var(--ds-card-line)] outline-hidden hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-35">
            <Chevron />
          </button>
        ) : null}
      </div>

      <div role="group" aria-label={`${label}, ${month.title}`} className="grid min-w-0 grid-cols-7">
        {HEAD.map((h) => (
          <span key={h} aria-hidden className="pb-1 text-center type-caption text-muted-foreground">
            {h.slice(0, 1)}
          </span>
        ))}
        {month.weeks.flat().map((d, i) => {
          if (!d) return <span key={`gap-${i}`} aria-hidden className="h-12" />;
          const col = i % 7;
          const band = bandAt(value, d);
          const span = band ? spanAt(value, d) : null;
          const single = value.days.includes(d);
          const isFirst = first === d;
          const end = band === "start" || band === "end" || band === "one";
          const dark = single || end;
          const isToday = d === today;
          const tappable = can.has(d) && !disabled;
          const marked = single || !!band;
          const bandEl =
            band && band !== "one" ? (
              <span
                aria-hidden
                data-band={d}
                className={cn(
                  "pointer-events-none absolute inset-y-1 transition-colors duration-[var(--ds-state)]",
                  span?.status === "pending" ? "bg-[var(--ds-tint)]" : "bg-accent",
                  band === "start" ? "left-1/2 right-0" : band === "end" ? "left-0 right-1/2" : "inset-x-0",
                  col === 0 && band !== "start" && "rounded-l-full",
                  col === 6 && band !== "end" && "rounded-r-full",
                )}
              />
            ) : null;
          const dot = cn(
            "relative inline-flex size-10 items-center justify-center rounded-full type-small type-num transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)]",
            isFirst ? "bg-primary font-bold text-primary-foreground" : dark ? "bg-foreground font-bold text-background" : band ? "font-semibold" : "",
            !dark && !isFirst && isToday && "ring-[1.5px] ring-[var(--link)]",
            !dark && !isFirst && !band && !isToday && tappable && "border-[1.5px] border-[var(--ds-card-line)] group-hover:border-foreground",
          );
          if (!can.has(d))
            return (
              <span key={d} aria-hidden className={cn("relative flex h-12 items-center justify-center", !band && "text-muted-foreground/60")}>
                {bandEl}
                <span className={dot}>{Number(d.slice(8))}</span>
              </span>
            );
          return (
            <button
              key={d}
              type="button"
              aria-pressed={marked}
              aria-label={`${spanWords(d, d)}${isToday ? `, ${AWAY_WORDS.today}` : ""}${marked ? `, ${words.marked}` : ""}`}
              disabled={!tappable}
              onClick={() => tap(d)}
              data-date={d}
              className="ds-press group relative flex h-12 min-w-0 items-center justify-center outline-hidden focus-visible:[&>span:last-child]:ring-2 focus-visible:[&>span:last-child]:ring-ring disabled:cursor-default"
            >
              {bandEl}
              <span className={dot}>{Number(d.slice(8))}</span>
            </button>
          );
        })}
      </div>

      {note ? (
        <p role="alert" className="type-small text-status-alert-fg">
          {note}
        </p>
      ) : null}

      {summary === undefined ? (
        <p className="type-body font-semibold type-num" data-testid={`${idPrefix}-count`}>
          {countWords(count)}
        </p>
      ) : (
        summary
      )}
      {items.length ? (
        <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-b border-[var(--ds-hairline)]" aria-label={label}>
          {items.map((it) => (
            <li key={it.key} className="flex min-h-12 min-w-0 items-center justify-between gap-3 py-1">
              <span className="min-w-0 type-body type-num">
                {it.words}
                {itemNote?.(it) ? <span className="block type-small text-muted-foreground" data-testid={`${idPrefix}-note-${it.key}`}>{itemNote(it)}</span> : null}
                {it.status === "pending" ? <span className="block type-small text-status-pending-fg">{AWAY_WORDS.pending}</span> : it.status === "declined" ? <span className="block type-small text-status-alert-fg">{AWAY_WORDS.declined}</span> : null}
              </span>
              {it.removable && !disabled ? (
                <button
                  type="button"
                  aria-label={AWAY_WORDS.remove(it.words)}
                  onClick={() => {
                    setNote(null);
                    onChange(removeMark(value, it.key));
                  }}
                  className="ds-press inline-flex size-11 shrink-0 items-center justify-center rounded-full outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

function Chevron({ left = false }: { left?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d={left ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}
