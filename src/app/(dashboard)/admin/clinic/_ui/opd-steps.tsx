import Link from "next/link";

import { opdPrefsCount } from "@/lib/clinic/engine/actions";
import { cn } from "@/lib/utils";
import { loadChangeRequests, loadRoundAdmin } from "../../../_clinic/round-bridge";
import { ViewTabs } from "../../_v2/kit";
import { opdSteps, stepOf, stepStatus, type OpdPlace, type OpdStepFacts } from "./opd-steps-logic";
import { DATES_WORDS, datesMissing } from "./opd-list-logic";

/** Reads the facts for the status lines. Each read is allowed to fail: its line then says what the step is for. */
async function loadFacts(cohortId: string): Promise<OpdStepFacts> {
  const [prefs, round, waiting] = await Promise.all([
    opdPrefsCount(cohortId).catch(() => null),
    loadRoundAdmin(cohortId).catch(() => null),
    loadChangeRequests(cohortId, "pending").catch(() => null),
  ]);
  const p = prefs && prefs.ok ? prefs.data : null;
  const r = round && round.ok && round.data.ready ? round.data.round : null;
  return {
    onList: p ? p.onList : null,
    filled: p ? p.filled : null,
    waiting: p ? p.waiting : null,
    round: r ? { status: r.status, open: r.open, closesAt: r.closesAt, endDate: r.endDate, leads: r.leadIds.length } : null,
    requests: waiting && waiting.ok && waiting.data.ready ? waiting.data.requests.length : null,
    datesMissing: datesMissing(p),
  };
}

/**
 * The OPD area's steps, in order, at the top of every OPD page: 1 OPD list,
 * 2 Choices, 3 Arrange, 4 Schedule, 5 Requests, 6 Case papers, 7 Progress.
 * Each with one line saying where it stands. Under it, the pages of the step
 * that is open (only when the step has more than one).
 */
export async function OpdSteps({ cohortId, here }: { cohortId: string; here: OpdPlace }) {
  const steps = opdSteps(cohortId);
  const facts = await loadFacts(cohortId);
  const current = stepOf(here, steps);
  return (
    <div className="flex min-w-0 flex-col gap-3" data-testid="opd-steps">
      <nav aria-label="OPD steps" className="min-w-0">
        <ol className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4 xl:grid-cols-7">
          {steps.map((s) => {
            const on = s.id === current.id;
            return (
              <li key={s.id} className="min-w-0">
                <Link
                  href={s.places[0]!.href}
                  aria-current={on ? "step" : undefined}
                  className={cn(
                    "flex h-full min-h-11 min-w-0 flex-col gap-0.5 rounded-[10px] border px-3 py-2 outline-none transition-colors duration-[var(--ds-state)] focus-visible:ring-2 focus-visible:ring-ring",
                    on ? "border-foreground bg-[var(--ds-tint)]" : "border-[var(--ds-card-line)] hover:border-foreground/60",
                  )}
                >
                  <span className="type-small font-semibold">
                    <span className="type-num text-link">{s.n}</span> {s.label}
                  </span>
                  <span className="type-caption type-num text-muted-foreground [overflow-wrap:anywhere]">{stepStatus(s.id, facts)}</span>
                </Link>
              </li>
            );
          })}
        </ol>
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
      {current.places.length > 1 ? <ViewTabs label={current.label} current={here} tabs={current.places.map((p) => ({ id: p.id, label: p.label, href: p.href }))} /> : null}
    </div>
  );
}
