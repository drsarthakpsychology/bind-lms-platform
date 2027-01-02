import Link from "next/link";
import { Check, Stethoscope } from "lucide-react";

import type { ClinicOpdDayAnswer, ClinicVisitRoundFields } from "@/lib/app-api/contract";
import type { ClinicVisit } from "@/lib/clinic/types";
import { alsoWords, OPD_BUTTON, opdDay, opdSteps, travelWords, whoWords, type OpdDay, type OpdDayVisit } from "@/lib/clinic/opd-day";
import { cn } from "@/lib/utils";
import { timeRange } from "./format";
import { ReachedButton, type Reached } from "./reached-button";
import type { Res } from "./result";

/** The OPD day card of a student: the day that matters now, and why it was sent back when it was. */
export type OpdDayData = OpdDay & {
  today: string;
  note: string | null;
  /** The OPD of today has ended. */
  over?: boolean;
  /** "I have reached" belongs on this card. `said`: when they pressed it. */
  reach?: { said: Reached | null };
};

const asDay = (v: ClinicVisit & ClinicVisitRoundFields): OpdDayVisit => ({ id: v.assignmentId, date: v.date, start: v.start, end: v.end, state: v.state, sent: v.sent, back: v.back, noCase: v.noCase, notMarked: v.notMarked, who: v.teamMateNames, travel: v.travelsWith });

/** A cancelled OPD is no day to go to. One where something was sent or decided keeps its news. */
const isOn = (v: ClinicVisit & ClinicVisitRoundFields) => !v.cancelled || Boolean(v.sent || v.back || v.noCase) || v.state === "done";

/** The card's data from my OPD days, at this moment in India. Null when there is no day to show. */
export function opdDayData(visits: readonly (ClinicVisit & ClinicVisitRoundFields)[], now: number): OpdDayData | null {
  const ist = new Date(now + 5.5 * 3_600_000);
  const today = ist.toISOString().slice(0, 10);
  const day = opdDay(visits.filter(isOn).map(asDay), today, ist.getUTCHours() * 60 + ist.getUTCMinutes());
  const over = Boolean(day?.isToday && day.end && ist.toISOString().slice(11, 16) >= day.end.slice(0, 5));
  return day && { ...day, today, over, note: visits.find((v) => v.assignmentId === day.id)?.backNote ?? null };
}

/** Adds what the student already said today. Read only on the day itself; when it does not load, the card stays as it was. */
export async function withReach(day: OpdDayData | null, load: () => Promise<Res<ClinicOpdDayAnswer>>): Promise<OpdDayData | null> {
  if (!day?.isToday || day.moment === "present") return day;
  const r = await load().catch(() => null);
  const life = r?.ok && r.data.ready ? r.data.day : null;
  if (!life || life.cancelled || life.date !== day.date) return day;
  return { ...day, reach: { said: life.reached ? { at: life.reached.at, undoUntil: life.reached.undoUntil } : null } };
}

const say = (date: string, o: Intl.DateTimeFormatOptions) => new Date(`${date}T12:00:00Z`).toLocaleDateString("en-IN", { ...o, timeZone: "UTC" });
const short = (date: string) => say(date, { day: "numeric", month: "short" });
function bigDay(date: string, today: string): string {
  const n = Math.round((Date.parse(date) - Date.parse(today)) / 86_400_000);
  return n === 0 ? "Today" : n === 1 ? "Tomorrow" : n === -1 ? "Yesterday" : short(date);
}

/** Where the button of each moment opens, on the right day. */
export function opdHref(d: Pick<OpdDay, "moment" | "date" | "id">): string {
  if (d.moment === "before") return `/leave?day=${d.date}`;
  if (d.moment === "going") return "/clinic/travel?late=1";
  return `/opd?view=papers&day=${d.id}`;
}

const button = "relative z-10 inline-flex min-h-12 min-w-0 items-center justify-center rounded-[var(--ds-radius)] border-[1.5px] px-5 py-2.5 text-center type-body font-bold outline-none ds-press focus-visible:ring-[3px] focus-visible:ring-current/60";

/**
 * One OPD day, the same on Today, Clinic and My OPD: date, time, who comes,
 * who I travel with, and one button that fits the moment, always in the same
 * place. Sending the cases IS asking for attendance, so once the day has begun
 * the card shows the four steps to Present.
 */
export function OpdDayCard({ d, href, as: As = "li", children }: { d: OpdDayData; /** Where the card itself opens. Left out on My OPD: it is already there. */ href?: string; as?: "li" | "section"; children?: React.ReactNode }) {
  const steps = opdSteps(d.moment, d.noCase);
  const reached = Boolean(d.reach?.said);
  // Until the OPD ends the big button is "I have reached"; after that, sending the cases.
  const reachFirst = Boolean(d.reach) && !reached && !d.over && d.moment !== "back";
  // Who is there is not late, and did come.
  const act = reached && (d.moment === "going" || d.moment === "before") ? null : OPD_BUTTON[d.moment];
  const lime = !reachFirst && (d.moment === "send" || d.moment === "back");
  const travel = travelWords(d.travel);
  const who = whoWords(d.who);
  const label = d.date > d.today ? "Next OPD" : "OPD day";
  return (
    <As data-tone="blue" data-size={2} data-opd-day={d.moment} aria-label={As === "section" ? label : undefined} className="ds-tile-cell">
      <div className="ds-tile">
        <span className="ds-tile-top">
          <Stethoscope aria-hidden className="size-5 shrink-0" />
          {href ? (
            <Link href={href} className="min-w-0 flex-1 outline-none after:absolute after:inset-0 after:rounded-[inherit] focus-visible:after:ring-[3px] focus-visible:after:ring-inset focus-visible:after:ring-current">
              {label}
            </Link>
          ) : (
            <span className="min-w-0 flex-1">{label}</span>
          )}
          <span className="shrink-0 text-right font-medium type-num">{timeRange(d.start, d.end)}</span>
        </span>
        <span className="ds-tile-body">
          <span className="ds-big">{bigDay(d.date, d.today)}</span>
          <span className="ds-tile-meta">
            {say(d.date, { weekday: "long" })}
            {travel ? <span className="block font-bold [overflow-wrap:anywhere]">{travel}</span> : null}
            {who ? <span className="block [overflow-wrap:anywhere]">{travel ? `Also ${who}` : `With ${who}`}</span> : null}
          </span>
          {children}
          {steps ? (
            <ol aria-label="Where this day stands" className="mt-2 flex min-w-0 flex-col gap-1 sm:flex-row sm:flex-wrap sm:gap-x-5">
              {steps.map((s) => (
                <li key={s.label} aria-current={s.state === "now" ? "step" : undefined} className={cn("flex items-center gap-2 type-small", s.state === "now" ? "font-bold" : "font-medium")}>
                  <span aria-hidden className={cn("grid size-4 shrink-0 place-items-center rounded-full border-[1.5px] border-current [&_svg]:size-3", s.state === "todo" && "opacity-60")}>
                    {s.state === "done" ? <Check strokeWidth={3} /> : s.state === "now" ? <span className="size-1.5 rounded-full bg-current" /> : null}
                  </span>
                  {s.label}
                  <span className="sr-only">{s.state === "done" ? ", done" : s.state === "todo" ? ", to come" : ""}</span>
                </li>
              ))}
            </ol>
          ) : null}
          {d.moment === "back" ? <span className="type-small font-semibold [overflow-wrap:anywhere]">{d.note ? `The admin says: ${d.note}` : d.noCase ? "Look at it and send it again." : "Fix the PDF and send it again."}</span> : null}
          {d.reach ? <ReachedButton date={d.date} said={d.reach.said} big={reachFirst} /> : null}
          {act ? (
            <Link href={opdHref(d)} className={cn(button, "mt-3 w-full sm:w-fit", lime ? "border-[#111111] bg-primary text-primary-foreground" : "border-current")}>
              {act}
            </Link>
          ) : null}
          {d.also ? <span className="mt-1 type-small font-medium">{alsoWords(`${say(d.also.date, { weekday: "short" })} ${short(d.also.date)}`, d.also.moment)}</span> : null}
        </span>
      </div>
    </As>
  );
}
