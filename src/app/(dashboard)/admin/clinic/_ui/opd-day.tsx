"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { toast } from "sonner";

import { BATCH_LABEL, dayLong, dayShort } from "@/components/clinic/format";
import type { Res } from "@/components/clinic/result";
import { FilterButton, FilterLine } from "@/components/filters/filter-button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { ClinicBatch, ClinicPlaceBoard, ClinicPlaceBody, ClinicPlacePerson, ClinicPlaceResult } from "@/lib/app-api/contract";
import { addMonths, keyMove, monthGrid, monthLabel, monthOf } from "@/lib/clinic/calendar";
import { dayStop, freeSeats, insteadOf, nameOfPerson, nextDayOf, pickList, placeStop, placeWarnings, sessionAt, visitsSoFar, type PlaceFilter } from "@/lib/clinic/place";
import type { FilterGroup, FilterValues } from "@/lib/filters/filters";
import { cn } from "@/lib/utils";
import { useFresh } from "@/components/live/use-fresh";
import { Empty, Notice, Tag, btn, control, rowList } from "../../_v2/kit";
import { StandWord, type StandDay } from "./opd-stand";

/**
 * Put a student on any open OPD day by hand (owner, 23 Dec 2026), also a day with nobody: tap a
 * day, Morning or Evening, pick one or more students, done. The one place for it: every "Add OPD
 * day" on the website opens this page. The rules are src/lib/clinic/place.ts; the server checks
 * them again when it saves.
 */
export type OpdDayActions = {
  place: (roundId: string, body: ClinicPlaceBody) => Promise<Res<ClinicPlaceResult>>;
  reload: (roundId: string) => Promise<Res<ClinicPlaceBoard>>;
};

const unreachable: { ok: false; error: string; code?: string } = { ok: false, error: "Could not reach the server. Check the internet and try again." };
const BATCHES = ["morning", "evening"] as const;
const WEEK_HEAD = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const FILTERS: FilterGroup[] = [
  { id: "time", label: "Asked for", options: [{ value: "any", label: "Any time" }, { value: "morning", label: "Morning" }, { value: "evening", label: "Evening" }] },
  { id: "cases", label: "Cases", options: [{ value: "any", label: "All" }, { value: "behind", label: "Cases behind" }] },
  { id: "week", label: "That week", options: [{ value: "any", label: "All" }, { value: "free", label: "No OPD day that week" }] },
];
const filterOf = (v: FilterValues): PlaceFilter => ({ time: v.time === "morning" || v.time === "evening" ? v.time : "any", behind: v.cases === "behind", free: v.week === "free" });
const first = (p: { name: string | null }) => nameOfPerson(p).split(" ")[0]!;
const list = (names: string[]) => (names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0] ?? "");

/** The time of day that opens for a date: what the student asked for, else the one with fewer students. */
export function openingBatch(b: ClinicPlaceBoard, date: string, p: ClinicPlacePerson | null): ClinicBatch {
  const here = BATCHES.filter((x) => sessionAt(b, date, x));
  if (p?.timePref && p.timePref !== "either" && here.includes(p.timePref)) return p.timePref;
  return [...here].sort((x, y) => sessionAt(b, date, x)!.people.length - sessionAt(b, date, y)!.people.length)[0] ?? "morning";
}

export function OpdDay({ initial, actions, canWrite, student = null, date: startDate = null, batch: startBatch = null, adding = false, over = [] }: { initial: ClinicPlaceBoard; actions: OpdDayActions; canWrite: boolean; /** Opened from a student: already picked. */ student?: string | null; date?: string | null; batch?: ClinicBatch | null; /** Opened from a free place: Add student is open. */ adding?: boolean; /** Every session with its people and its page; what is open and was changed here comes from the schedule. */ over?: readonly StandDay[] }) {
  const [board, setBoard] = useFresh(initial);
  const days = React.useMemo(() => [...new Set(board.sessions.map((s) => s.date))], [board]);
  const seats = React.useMemo(() => {
    const open = board.sessions.filter((s) => !over.some((o) => o.cancelled && o.date === s.date && o.batch === s.batch));
    const key = (s: { date: string; batch: string }) => `${s.date}|${s.batch === "morning" ? 0 : 1}`;
    return [...over.filter((o) => !open.some((s) => key(s) === key(o))), ...open].sort((x, y) => key(x).localeCompare(key(y))) as StandDay[];
  }, [over, board]);
  const lone = board.people.find((p) => p.userId === student) ?? null;
  const [date, setDate] = React.useState(() => (startDate && seats.some((x) => x.date === startDate) ? startDate : days.find((d) => !lone || !dayStop(lone, d)) ?? days[0] ?? seats.at(-1)?.date ?? null));
  const [batch, setBatch] = React.useState<ClinicBatch>(() => (startBatch && date === startDate ? startBatch : date && days.includes(date) ? openingBatch(board, date, lone) : (seats.find((x) => x.date === date)?.batch ?? "morning")));
  const [picked, setPicked] = React.useState<string[]>(lone && canWrite ? [lone.userId] : []);
  const [picking, setPicking] = React.useState(adding && canWrite);
  const [chosen, setChosen] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const dayRef = React.useRef<HTMLHeadingElement>(null);

  if (!date) return <Empty>No OPD days are open in the published schedule.</Empty>;

  const openDay = (d: string) => {
    setDate(d);
    const there = seats.filter((x) => x.date === d);
    if (!days.includes(d)) setBatch(there[0]!.batch);
    else setBatch(openingBatch(board, d, picked.length === 1 ? (board.people.find((p) => p.userId === picked[0]) ?? null) : null));
    setError(null);
    // On a phone the day is under the calendar.
    window.requestAnimationFrame?.(() => dayRef.current?.scrollIntoView?.({ block: "nearest", behavior: "smooth" }));
  };
  const send = async (body: ClinicPlaceBody): Promise<ClinicPlaceResult | null> => {
    const r = await actions.place(board.roundId, body).catch(() => unreachable);
    if (r.ok) {
      setBoard(r.data.board);
      return r.data;
    }
    setError(r.error);
    // Someone else may have changed the day: show it as it is now.
    if (r.code === "conflict") {
      const fresh = await actions.reload(board.roundId).catch(() => unreachable);
      if (fresh.ok) setBoard(fresh.data);
    }
    return null;
  };
  const save = async (body: ClinicPlaceBody) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await send(body);
    setBusy(false);
    if (!r) return;
    setPicked([]);
    setChosen({});
    setPicking(false);
    toast.success(r.told, {
      duration: 12_000,
      action: {
        label: "Undo",
        onClick: () => {
          void (async () => {
            for (const u of r.undo) if (!(await send(u))) return void toast.error("Not undone. Open the day and look.");
            toast("Undone.");
          })();
        },
      },
    });
  };

  const at = (b: ClinicBatch) => seats.find((x) => x.date === date && x.batch === b) ?? null;
  const here = BATCHES.filter(at);
  const now = at(batch);
  const s = now?.cancelled ? null : sessionAt(board, date, batch);
  /** Over or running: nobody is added any more, and who came is marked on the session's own page. */
  const past = !s;
  const was = over.find((x) => x.date === date && x.batch === batch) ?? null;
  const page = was?.href ?? null;
  const standing = new Map(was?.people.map((p) => [p.userId, p.stand]));
  /** Who was planned and is not on it any more. */
  const gone = s ? (was?.people.filter((p) => p.stand?.kind === "moved" && !s.people.some((x) => x.userId === p.userId)) ?? []) : [];
  const free = freeSeats(s);
  const toggle = (u: string) => {
    setError(null);
    setPicked((p) => (p.includes(u) ? p.filter((x) => x !== u) : [...p, u]));
  };

  return (
    <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-10">
      <DayCalendar seats={seats} today={board.from} date={date} onPick={openDay} person={picked.length === 1 ? (board.people.find((p) => p.userId === picked[0]) ?? null) : null} />
      <section aria-labelledby="opd-day-title" className="flex min-w-0 flex-col gap-4">
        <h2 id="opd-day-title" ref={dayRef} tabIndex={-1} className="outline-none scroll-mt-[calc(var(--top-h)+0.5rem)] type-h3">
          {date === board.from ? `Today, ${dayLong(date)}` : dayLong(date)}
        </h2>
        {here.length > 1 ? (
          <SegmentedControl label="Time of day" value={batch} onValueChange={(b) => { setBatch(b); setError(null); }} options={here.map((b) => ({ value: b, label: `${BATCH_LABEL[b]} · ${at(b)!.people.length}` }))} />
        ) : (
          <p className="type-small font-semibold">{past ? BATCH_LABEL[batch] : `Only the ${batch} is open.`}</p>
        )}
        {now?.cancelled ? <Notice>This OPD was cancelled.</Notice> : null}
        {now?.people.length || gone.length ? (
          <ul aria-label="Who comes" className={rowList}>
            {[...(s?.people ?? (now?.people ?? []).map((p) => ({ ...p, off: undefined }))), ...gone.map((p) => ({ ...p, off: undefined }))].map((p) => (
              <li key={p.userId} className="flex min-h-11 min-w-0 items-center justify-between gap-3 py-1.5">
                <span className="min-w-0 type-small font-semibold [overflow-wrap:anywhere]">
                  {nameOfPerson(p)}
                  {p.off ? <Tag className="ml-2 align-middle">Extra visit</Tag> : null}
                </span>
                {standing.get(p.userId) ? <StandWord stand={standing.get(p.userId)!} /> : null}
                {p.off && canWrite ? (
                  <button type="button" className={btn.ghost} disabled={busy} aria-label={`Take ${nameOfPerson(p)} off this day`} onClick={() => void save({ action: "off", userIds: [p.userId], date })}>
                    Take off
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <p className="type-body">{date <= board.from ? "Nobody was on this session." : "Nobody comes yet."}</p>
        )}
        {page && (date <= board.from || now?.cancelled) ? (
          <Link href={page} className={cn(btn.ink, "self-start")}>
            Open this session
          </Link>
        ) : null}
        {canWrite && !picking && free > 0 ? (
          <button type="button" className={cn(picked.length ? btn.quiet : btn.primary, "self-start")} onClick={() => setPicking(true)}>
            <Plus aria-hidden />
            {picked.length ? "Add another student" : "Add student"}
          </button>
        ) : null}
        {!past && !free ? <p className="type-small text-muted-foreground">This session is full.</p> : null}
        {canWrite && picking && free > 0 ? <Picker board={board} date={date} picked={picked} toggle={toggle} /> : null}
        {canWrite && !past && picked.length ? <Summary board={board} date={date} batch={batch} picked={picked} toggle={toggle} chosen={chosen} setChosen={setChosen} busy={busy} onSave={(b) => void save(b)} /> : null}
        {error ? <Notice tone="alert">{error}</Notice> : null}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------ calendar */

function DayCalendar({ seats, today, date, onPick, person }: { seats: readonly StandDay[]; today: string; date: string; onPick: (d: string) => void; person: ClinicPlacePerson | null }) {
  const [month, setMonth] = React.useState(() => monthOf(date));
  const firstMonth = monthOf(seats[0]!.date);
  const lastMonth = monthOf(seats.at(-1)!.date);
  const on = (d: string) => seats.filter((x) => x.date === d);
  const refs = React.useRef(new Map<string, HTMLButtonElement>());
  const grid = monthGrid(month);
  const inMonth = grid.weeks.flat().filter((d) => monthOf(d) === month && on(d).length > 0);
  const focusDay = inMonth.includes(date) ? date : inMonth[0];
  const onKey = (e: React.KeyboardEvent, d: string) => {
    let to = keyMove(d, e.key);
    if (!to) return;
    e.preventDefault();
    // Closed days are stepped over.
    const back = to < d;
    const open = inMonth.filter((x) => (back ? x <= to! : x >= to!));
    to = (back ? open.at(-1) : open[0]) ?? d;
    refs.current.get(to)?.focus();
  };
  return (
    <section aria-label="OPD days" className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 items-center gap-1">
        <h2 className="mr-auto type-h3 type-num" id="opd-cal-title" aria-live="polite">
          {monthLabel(month)}
        </h2>
        <button type="button" className={btn.ghost} disabled={month <= firstMonth} aria-label={`Previous month, ${monthLabel(addMonths(month, -1))}`} onClick={() => setMonth(addMonths(month, -1))}>
          <ChevronLeft aria-hidden />
        </button>
        <button type="button" className={btn.ghost} disabled={month >= lastMonth} aria-label={`Next month, ${monthLabel(addMonths(month, 1))}`} onClick={() => setMonth(addMonths(month, 1))}>
          <ChevronRight aria-hidden />
        </button>
      </div>
      <table aria-labelledby="opd-cal-title" className="w-full min-w-0 table-fixed border-collapse">
        <thead>
          <tr>
            {WEEK_HEAD.map((w) => (
              <th key={w} scope="col" className="pb-1 text-center type-caption font-semibold text-muted-foreground">
                <abbr title={w} className="no-underline">
                  {w.slice(0, 3)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {grid.weeks.map((w) => (
            <tr key={w[0]}>
              {w.map((d) => {
                const here = monthOf(d) === month ? on(d) : [];
                if (!here.length)
                  return (
                    <td key={d} className="p-0.5 text-center align-top type-small type-num text-muted-foreground">
                      <span className="block min-h-16 py-1.5 opacity-50">{monthOf(d) === month ? Number(d.slice(8)) : ""}</span>
                    </td>
                  );
                const stop = person ? dayStop(person, d) : null;
                const words = here.map((x) => `${x.batch} ${x.cancelled ? "cancelled" : x.people.length ? x.people.length : "nobody"}`).join(", ");
                return (
                  <td key={d} className="p-0.5 align-top">
                    <button
                      type="button"
                      ref={(el) => {
                        if (el) refs.current.set(d, el);
                        else refs.current.delete(d);
                      }}
                      tabIndex={d === focusDay ? 0 : -1}
                      onKeyDown={(e) => onKey(e, d)}
                      onClick={() => onPick(d)}
                      aria-pressed={d === date}
                      aria-label={`${dayLong(d)}: ${words}${stop ? `. ${nameOfPerson(person!)}: ${stop.toLowerCase()}` : ""}`}
                      data-testid={`opd-cal-${d}`}
                      className={cn(
                        "flex min-h-16 w-full flex-col items-center gap-0.5 rounded-md border border-transparent py-1.5 outline-none transition-colors duration-[var(--ds-state)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring",
                        d === date && "border-foreground bg-[var(--ds-tint)]",
                        (stop || d < today) && "opacity-60",
                      )}
                    >
                      <span className={cn("type-small type-num font-semibold", d === today && "underline underline-offset-4")}>{Number(d.slice(8))}</span>
                      {here.map((x) => (
                        <span key={x.batch} className={cn("type-caption type-num leading-tight", x.people.length || d < today ? "text-muted-foreground" : "font-bold text-link")}>
                          {x.batch === "morning" ? "M" : "E"} {x.cancelled ? "off" : x.people.filter((p) => p.stand?.kind !== "moved").length}
                        </span>
                      ))}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="type-caption text-muted-foreground">M is morning, E is evening, with how many students come.{seats.some((x) => x.cancelled) ? " Off is cancelled." : ""}</p>
    </section>
  );
}

/* -------------------------------------------------------- the students */

function Picker({ board, date, picked, toggle }: { board: ClinicPlaceBoard; date: string; picked: readonly string[]; toggle: (u: string) => void }) {
  const [q, setQ] = React.useState("");
  const [values, setValues] = React.useState<FilterValues>({});
  const names = new Map(board.people.map((p) => [p.userId, nameOfPerson(p)]));
  const rows = pickList(board, date, q, filterOf(values));
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a student" aria-label="Find a student by name or roll number" autoComplete="off" className={cn(control, "flex-1 text-base md:text-sm")} />
        <FilterButton compact groups={FILTERS} values={values} onApply={setValues} />
      </div>
      <FilterLine groups={FILTERS} values={values} onApply={setValues} />
      {rows.length ? (
        <ul aria-label="Students to pick" className={rowList}>
          {rows.map((p) => {
            const stop = dayStop(p, date);
            const next = nextDayOf(p, board.from);
            const n = visitsSoFar(p, board.from);
            const facts = [
              `${n} ${n === 1 ? "visit" : "visits"} so far`,
              next ? `next ${dayShort(next)}` : "no day planned",
              p.partners.length ? `travels with ${list(p.partners.map((m) => names.get(m) ?? "a student"))}` : "",
              p.timePref === "morning" || p.timePref === "evening" ? `asked for ${p.timePref}` : "",
              p.behind ? "cases behind" : "",
              p.onList ? "" : "not on the OPD list",
            ].filter(Boolean);
            return (
              <li key={p.userId}>
                <label className={cn("flex min-h-14 min-w-0 items-center gap-3 py-2 transition-colors duration-[var(--ds-state)]", stop ? "cursor-not-allowed" : "cursor-pointer hover:bg-[var(--ds-tint)]")}>
                  <input type="checkbox" checked={picked.includes(p.userId)} disabled={Boolean(stop) && !picked.includes(p.userId)} onChange={() => toggle(p.userId)} className="size-5 shrink-0 accent-[var(--link)]" />
                  <span className="min-w-0">
                    <span className={cn("block type-small font-semibold [overflow-wrap:anywhere]", stop && "text-muted-foreground")}>{nameOfPerson(p)}</span>
                    <span className="block type-caption type-num text-muted-foreground [overflow-wrap:anywhere]">{stop ?? facts.join(" · ")}</span>
                  </span>
                </label>
              </li>
            );
          })}
        </ul>
      ) : (
        <Empty>No student matches. Clear the search or the filter.</Empty>
      )}
    </div>
  );
}

/* --------------------------------------------------- what will happen */

function Summary({ board, date, batch, picked, toggle, chosen, setChosen, busy, onSave }: { board: ClinicPlaceBoard; date: string; batch: ClinicBatch; picked: readonly string[]; toggle: (u: string) => void; chosen: Record<string, string>; setChosen: React.Dispatch<React.SetStateAction<Record<string, string>>>; busy: boolean; onSave: (b: ClinicPlaceBody) => void }) {
  const [changing, setChanging] = React.useState<string | null>(null);
  const people = picked.map((u) => board.people.find((p) => p.userId === u)).filter((p) => p !== undefined);
  const stop = placeStop(board, picked, date, batch);
  const warnings = stop ? [] : placeWarnings(board, picked, date, batch);
  const instead = insteadOf(board, picked, chosen);
  const who = people.length > 2 ? `${people.length} students` : list(people.map(first));
  const where = `${dayShort(date)}, ${batch}`;
  return (
    <div role="group" aria-label="What will happen" className="sticky bottom-[calc(var(--nav-h,0px)+0.75rem)] z-20 flex max-h-[60dvh] min-w-0 flex-col gap-3 overflow-y-auto rounded-[var(--ds-radius)] border-[1.5px] border-foreground bg-background p-4 lg:bottom-3">
      <ul className="flex min-w-0 flex-col gap-1">
        {people.map((p) => (
          <li key={p.userId} className="flex min-w-0 flex-wrap items-center justify-between gap-x-2">
            <span className="min-w-0 type-small [overflow-wrap:anywhere]">
              <span className="font-semibold">{nameOfPerson(p)}</span>, {instead[p.userId] ? `instead of ${dayShort(instead[p.userId]!)}` : "an extra visit"}
            </span>
            <span className="flex shrink-0">
              {changing === p.userId ? (
                <select
                  aria-label={`Visit of ${nameOfPerson(p)}`}
                  autoFocus
                  value={instead[p.userId] ?? "extra"}
                  onChange={(e) => {
                    setChosen((c) => ({ ...c, [p.userId]: e.target.value }));
                    setChanging(null);
                  }}
                  onBlur={() => setChanging(null)}
                  className={cn(control, "text-base md:text-sm")}
                >
                  <option value="extra">An extra visit</option>
                  {p.movable.map((d) => (
                    <option key={d} value={d}>
                      Instead of {dayShort(d)}
                    </option>
                  ))}
                </select>
              ) : p.movable.length ? (
                <button type="button" className={btn.ghost} aria-label={`Change the visit of ${nameOfPerson(p)}`} onClick={() => setChanging(p.userId)}>
                  Change
                </button>
              ) : null}
              <button type="button" className={btn.ghost} aria-label={`Do not add ${nameOfPerson(p)}`} onClick={() => toggle(p.userId)}>
                Remove
              </button>
            </span>
          </li>
        ))}
      </ul>
      {stop ? <Notice tone="alert">{stop}</Notice> : null}
      {warnings.map((w) => {
        const mate = w.add ? board.people.find((p) => p.userId === w.add) : null;
        return (
          <Notice key={`${w.code}|${w.userId}|${w.text}`}>
            <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
              <span className="min-w-0 flex-1 basis-48">{w.text}</span>
              {mate ? (
                <button type="button" className={btn.quiet} onClick={() => toggle(mate.userId)}>
                  Add {first(mate)} too
                </button>
              ) : null}
            </span>
          </Notice>
        );
      })}
      <button
        type="button"
        className={cn(btn.primary, "h-auto min-h-11 w-full whitespace-normal py-2")}
        disabled={busy || Boolean(stop)}
        aria-busy={busy}
        onClick={() => onSave({ action: "add", userIds: [...picked], date, batch, ...(Object.keys(instead).length ? { instead } : {}), ...(warnings.length ? { ok: [...new Set(warnings.map((w) => w.code))] } : {}) })}
      >
        {busy ? "Saving" : `Put ${who} on ${where}${warnings.length ? " anyway" : ""}`}
      </button>
      <p className="type-caption text-muted-foreground">{people.length === 1 ? "The student is" : "The students are"} told.</p>
    </div>
  );
}
