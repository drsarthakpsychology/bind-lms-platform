import Link from "next/link";

import { primaryButton, ProgressLine } from "@/components/ds/parts";
import type { ClinicMyOpdPlan, ClinicOpdPlanStatus, ClinicTodayOpdPlanFields } from "@/lib/app-api/contract";
import { cn } from "@/lib/utils";
import { dayLong, dayShort, timeRange, caseTarget } from "./format";

/**
 * My OPD: where I stand, in plain words. Status first, then the next day with
 * its time, cases done of needed, internship, papers to upload, every upcoming
 * day, and what changed lately. Days are planned ahead and can change as
 * others finish, and the card says so once. India time throughout.
 * No dashes in any line (owner text rules).
 */

export const TENTATIVE = "Planned ahead. Your days can change as others finish their cases.";

const BATCH: Record<"morning" | "evening", string> = { morning: "morning", evening: "evening" };

/** "Tue 8 Dec, morning, 11 am to 2 pm" */
export function dayLine(d: { date: string; batch: "morning" | "evening"; start?: string; end?: string }, long = false): string {
  const t = d.start ? timeRange(d.start, d.end) : "";
  return `${long ? dayLong(d.date) : dayShort(d.date)}, ${BATCH[d.batch]}${t ? `, ${t}` : ""}`;
}

/** "Riya", "Riya and Aman", "Riya, Aman and Priya", "Riya, Aman, Priya and 2 more". */
export function namesLine(names: readonly string[], max = 3): string {
  const shown = names.slice(0, max);
  if (names.length > max) return `${shown.join(", ")} and ${names.length - max} more`;
  return shown.length <= 2 ? shown.join(" and ") : `${shown.slice(0, -1).join(", ")} and ${shown[shown.length - 1]}`;
}

/** The one line for a status with nothing planned yet (null when days are planned). */
export function statusLine(status: ClinicOpdPlanStatus, p: { startDate: string | null; required: number }): string | null {
  switch (status) {
    case "not_started":
      return p.startDate ? `Your OPD starts on ${dayLong(p.startDate)}. Your days will show here before then.` : "Your OPD has not started yet. Your days will show here before then.";
    case "waiting":
      return "Your OPD days show here once the schedule is published.";
    case "finished":
      return p.required ? `You have finished all ${p.required} cases. No more OPD days are needed.` : "You have finished your OPD. No more days are needed.";
    case "needs_details":
      return "Tell us about your internship so we can plan your OPD days.";
    case "on_hold":
      return "Your OPD is on hold. The admin will let you know.";
    default:
      return null;
  }
}

/** "4 of 7 cases done. 3 to go." */
export function casesText(c: { done: number; required: number; remaining: number; extra?: number }): string {
  if (!c.required) return c.done ? `${c.done} ${c.done === 1 ? "case" : "cases"} done.` : "No cases yet.";
  return c.remaining ? `${c.done} of ${caseTarget(c.required, c.extra ?? 0)} cases done. ${c.remaining} to go.` : `All ${caseTarget(c.required, c.extra ?? 0)} cases done.`;
}

/** Papers I still owe, in one line (null when none). */
export function papersLine(p: { due: number; overdue: number; changes: number }): { text: string; late: boolean } | null {
  const owe = p.due + p.overdue;
  const bits: string[] = [];
  if (p.overdue) bits.push(`${p.overdue} late`);
  if (p.changes) bits.push(`${p.changes} to upload again`);
  if (!owe && !p.changes) return null;
  return { text: `Case papers to upload: ${owe + p.changes}${bits.length ? ` (${bits.join(", ")})` : ""}.`, late: p.overdue > 0 };
}

/**
 * `cases`: show the cases line (left out where the page already shows the count).
 * `upcoming`: list every planned day (left out where the page's own visit list shows them).
 * `action`: the one primary action under the summary (papers owed, fill in, and so on).
 */
export function OpdPlanCard({ plan, onFillIn, cases = true, upcoming = true, action }: { plan: ClinicMyOpdPlan; onFillIn?: string; cases?: boolean; upcoming?: boolean; action?: { href: string; label: string } }) {
  const next = plan.upcoming[0] ?? null;
  const status = statusLine(plan.status, { startDate: plan.startDate, required: plan.cases.required });
  const papers = papersLine(plan.papers);
  const pct = plan.cases.required ? (plan.cases.done / plan.cases.required) * 100 : 0;
  return (
    <section aria-labelledby="my-opd" className="flex min-w-0 flex-col gap-4">
      <div className="flex min-w-0 flex-col gap-1">
        <h2 id="my-opd" className="type-h3">
          My OPD
        </h2>
        {plan.status === "scheduled" || plan.status === "waiting" || plan.status === "not_started" ? <p className="type-small text-muted-foreground">{TENTATIVE}</p> : null}
      </div>

      {next ? (
        <p className="type-body">
          <span className="text-muted-foreground">Next OPD: </span>
          <span className="font-semibold">{dayLine(next, true)}</span>
        </p>
      ) : null}
      {status ? (
        <p className="type-body [overflow-wrap:anywhere]">
          {status}
          {plan.status === "needs_details" && onFillIn ? (
            <>
              {" "}
              <a href={onFillIn} className="font-semibold text-link underline-offset-4 hover:underline">
                Fill in
              </a>
            </>
          ) : null}
        </p>
      ) : null}

      <div className="flex min-w-0 flex-col gap-2">
        {cases ? (
          <>
            <ProgressLine pct={pct} label={casesText(plan.cases)} />
            <p className="type-small type-num">
              {casesText(plan.cases)}
              {plan.cases.offline ? ` ${plan.cases.offline} done offline.` : ""}
            </p>
          </>
        ) : null}
        {plan.duration || plan.startDate ? (
          <p className="type-small text-muted-foreground">
            {[plan.duration ? `Internship: ${plan.duration.label}.` : "", plan.startDate ? `OPD from ${dayShort(plan.startDate)}.` : "", plan.endDate ? `Ends ${dayShort(plan.endDate)}.` : ""].filter(Boolean).join(" ")}
          </p>
        ) : null}
        {papers ? <p className={cn("type-small font-semibold", papers.late && "text-status-alert-fg")}>{papers.text}</p> : null}
      </div>

      {upcoming && plan.upcoming.length > 1 ? (
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="type-small font-semibold">Upcoming days</h3>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {plan.upcoming.map((d) => (
              <li key={d.assignmentId} className="flex min-h-11 min-w-0 flex-wrap items-center justify-between gap-x-3 py-2 type-small">
                <span>{dayLine(d)}</span>
                {d.teamMateNames && d.teamMateNames.length ? <span className="text-muted-foreground">With {namesLine(d.teamMateNames)}</span> : d.teamMates ? <span className="text-muted-foreground">{d.teamMates === 1 ? "1 from your team" : `${d.teamMates} from your team`}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {plan.updates.length ? (
        <div className="flex min-w-0 flex-col gap-1">
          <h3 className="type-small font-semibold">Recent changes</h3>
          <ul className="flex min-w-0 flex-col gap-1">
            {plan.updates.slice(0, 5).map((u) => (
              <li key={u.id} className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                {u.text}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {action ? (
        <Link href={action.href} className={cn(primaryButton, "sm:self-start")}>
          {action.label}
        </Link>
      ) : null}
    </section>
  );
}

/** The small OPD card on Home: status or next day, cases, papers, one link. */
export function OpdHomeCard({ plan }: { plan: NonNullable<ClinicTodayOpdPlanFields["opdPlan"]> | (Pick<ClinicMyOpdPlan, "status"> & { next: ClinicMyOpdPlan["upcoming"][number] | null; casesDone: number; casesRequired: number; casesExtra?: number; papersDue: number }) }) {
  const status = plan.status === "scheduled" ? null : statusLine(plan.status, { startDate: null, required: plan.casesRequired });
  return (
    <Link href="/opd" className="group/opd flex min-w-0 flex-col gap-1 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] px-4 py-3 outline-none transition-colors duration-[var(--ds-state)] hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring">
      <span className="flex min-w-0 items-baseline justify-between gap-3">
        <span className="type-small font-bold">My OPD</span>
        <span className="type-caption text-link group-hover/opd:underline">Open</span>
      </span>
      {plan.next ? <span className="type-small">Next: {dayLine(plan.next)}</span> : status ? <span className="type-small">{status}</span> : null}
      <span className="type-caption text-muted-foreground type-num">
        {casesText({ done: plan.casesDone, required: plan.casesRequired, remaining: Math.max(0, plan.casesRequired - plan.casesDone), extra: plan.casesExtra })}
        {plan.papersDue ? ` Papers to upload: ${plan.papersDue}.` : ""}
      </span>
      {plan.next ? <span className="type-caption text-muted-foreground">Planned ahead, can change.</span> : null}
    </Link>
  );
}

/** Home card numbers from the full plan (the page already has it). */
export function homeCardOf(plan: ClinicMyOpdPlan) {
  return { status: plan.status, next: plan.upcoming[0] ?? null, casesDone: plan.cases.done, casesRequired: plan.cases.required, ...(plan.cases.extra ? { casesExtra: plan.cases.extra } : {}), papersDue: plan.papers.due + plan.papers.overdue + plan.papers.changes };
}
