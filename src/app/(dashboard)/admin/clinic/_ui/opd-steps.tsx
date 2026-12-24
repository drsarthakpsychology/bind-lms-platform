import Link from "next/link";
import { ChevronDown } from "lucide-react";

import { opdPrefsCount } from "@/lib/clinic/engine/actions";
import { cn } from "@/lib/utils";
import { loadWaitingRequests } from "../../../_clinic/bridge";
import { loadRoundAdmin } from "../../../_clinic/round-bridge";
import { ViewTabs } from "../../_v2/kit";
import { SETUP, opdHome, opdSteps, stepOf, stepStatus, type OpdPlace, type OpdStep, type OpdStepFacts } from "./opd-steps-logic";
import { DATES_WORDS, datesMissing } from "./opd-list-logic";

/** Reads the facts for the status lines. Each read is allowed to fail: its line then says what the step is for. */
async function loadFacts(cohortId: string): Promise<OpdStepFacts> {
  const [prefs, round, waiting] = await Promise.all([
    opdPrefsCount(cohortId).catch(() => null),
    loadRoundAdmin(cohortId).catch(() => null),
    loadWaitingRequests(cohortId).catch(() => null),
  ]);
  const p = prefs && prefs.ok ? prefs.data : null;
  const r = round && round.ok && round.data.ready ? round.data.round : null;
  return {
    onList: p ? p.onList : null,
    filled: p ? p.filled : null,
    waiting: p ? p.waiting : null,
    round: r ? { status: r.status, open: r.open, closesAt: r.closesAt, endDate: r.endDate, leads: r.leadIds.length } : null,
    requests: waiting && waiting.ok ? waiting.data : null,
    datesMissing: datesMissing(p),
  };
}

const tile = (on: boolean) =>
  cn(
    "flex h-full min-h-11 min-w-0 flex-col gap-0.5 rounded-[10px] border px-3 py-2 outline-none transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring",
    on ? "border-foreground bg-[var(--ds-tint)]" : "border-[var(--ds-card-line)] hover:border-foreground/60",
  );

function StepTile({ s, on, facts, n }: { s: OpdStep; on: boolean; facts: OpdStepFacts; n?: boolean }) {
  return (
    <Link href={s.places[0]!.href} aria-current={on ? "step" : undefined} className={tile(on)}>
      <span className="type-small font-semibold">
        {n ? <span className="type-num text-link">{s.n} </span> : null}
        {s.label}
      </span>
      <span className="type-caption type-num text-muted-foreground [overflow-wrap:anywhere]">{stepStatus(s.id, facts)}</span>
    </Link>
  );
}

/**
 * The way around OPD, on every OPD page: OPD days, Requests, Case PDFs and
 * Progress, and one row "Set up OPD" that holds steps 1 to 4 in order (open
 * on their own pages, and when the OPD dates are missing). Under it, the
 * pages of the step that is open (only when it has more than one).
 */
export async function OpdSteps({ cohortId, here }: { cohortId: string; here: OpdPlace }) {
  const steps = opdSteps(cohortId);
  const facts = await loadFacts(cohortId);
  const current = here === "days" ? null : stepOf(here, steps);
  const setup = steps.filter((s) => SETUP.includes(s.id));
  const daily = steps.filter((s) => !SETUP.includes(s.id));
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="opd-steps">
      <nav aria-label="OPD" className="flex min-w-0 flex-col gap-2">
        <ul className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
          <li className="min-w-0">
            <Link href={opdHome(cohortId)} aria-current={here === "days" ? "page" : undefined} className={tile(here === "days")}>
              <span className="type-small font-semibold">OPD days</span>
              <span className="type-caption text-muted-foreground">Who comes, add someone</span>
            </Link>
          </li>
          {daily.map((s) => (
            <li key={s.id} className="min-w-0">
              <StepTile s={s} on={s.id === current?.id} facts={facts} />
            </li>
          ))}
        </ul>
        <details className="group min-w-0 rounded-[10px] border border-[var(--ds-card-line)]" open={Boolean((current && SETUP.includes(current.id)) || facts.datesMissing)}>
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 rounded-[10px] px-3 py-2 type-small font-semibold outline-none hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
            <span>
              Set up OPD <span className="ml-1 type-caption font-normal text-muted-foreground">{stepStatus("schedule", facts)}</span>
            </span>
            <ChevronDown aria-hidden className="size-4 shrink-0 transition-transform duration-[var(--ds-state)] group-open:rotate-180 motion-reduce:transition-none" />
          </summary>
          <ol className="grid min-w-0 grid-cols-2 gap-2 p-2 pt-0 lg:grid-cols-4">
            {setup.map((s) => (
              <li key={s.id} className="min-w-0">
                <StepTile s={s} on={s.id === current?.id} facts={facts} n />
              </li>
            ))}
          </ol>
        </details>
      </nav>
      {facts.datesMissing ? (
        <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-[10px] border border-[var(--ds-card-line)] px-3 py-2" data-testid="opd-dates-first">
          <p className="type-small font-semibold">{DATES_WORDS.missing}</p>
          {here === "list" ? null : (
            <Link href={`/admin/clinic/opd-board?cohort=${cohortId}&view=list`} className="type-small font-semibold text-link underline-offset-4 hover:underline">
              {DATES_WORDS.set}
            </Link>
          )}
        </div>
      ) : null}
      {current && current.places.length > 1 ? <ViewTabs label={current.label} current={here} tabs={current.places.map((p) => ({ id: p.id, label: p.label, href: p.href }))} /> : null}
    </div>
  );
}
