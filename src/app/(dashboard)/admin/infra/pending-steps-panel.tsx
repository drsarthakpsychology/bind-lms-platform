import { Section, StatusWord } from "@/components/ds";
import type { PendingSteps, StepState } from "@/lib/ops/pending-steps";

const WORD: Record<StepState, { label: string; tone: "good" | "alert" | "quiet" }> = {
  applied: { label: "Done", tone: "good" },
  waiting: { label: "Waiting", tone: "alert" },
  unknown: { label: "Could not check", tone: "quiet" },
};

/** The line over the list. Pure, so it is tested. */
export function stepsLine(d: Pick<PendingSteps, "steps" | "waiting">): string {
  if (d.waiting) return `${d.waiting} ${d.waiting === 1 ? "update is" : "updates are"} waiting to be pasted. The parts they turn on stay off until then.`;
  if (d.steps.some((s) => s.state === "unknown")) return "Some updates could not be checked just now. Reload the page to try again.";
  return "Every update is in. Nothing is waiting.";
}

/**
 * /admin/infra, "Database updates": which pending database steps are not
 * pasted yet, read only. The check runs on the server (src/lib/ops/pending-steps.ts);
 * file names come for a Super Admin only, never SQL.
 */
export function PendingStepsPanel({ data }: { data: PendingSteps | null }) {
  return (
    <Section id="database-updates" title="Database updates">
      {data ? (
        <>
          <p className="type-small text-muted-foreground">{stepsLine(data)}</p>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {data.steps.map((s) => (
              <li key={s.id} className="flex min-h-14 min-w-0 items-center gap-4 py-2">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.title}</span>
                  <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{s.turnsOn}</span>
                  {s.file ? <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">File: {s.file}</span> : null}
                </span>
                <StatusWord tone={WORD[s.state].tone}>{WORD[s.state].label}</StatusWord>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="type-small text-muted-foreground">Could not check the database updates. Reload the page to try again.</p>
      )}
    </Section>
  );
}
