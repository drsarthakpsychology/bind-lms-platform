import { Section, StatusWord } from "@/components/ds";
import type { PendingSteps, StepState } from "@/lib/ops/pending-steps";
import { stepsSummary } from "@/lib/ops/pending-steps-words";
import { CopySqlButton } from "./copy-sql-button";

const WORD: Record<StepState, { label: string; tone: "good" | "alert" | "quiet" }> = {
  applied: { label: "Done", tone: "good" },
  waiting: { label: "Waiting", tone: "alert" },
  unknown: { label: "Could not check", tone: "quiet" },
};

/**
 * /admin/infra, "Database updates": which pending database steps are not
 * pasted yet, read only. The check runs on the server (src/lib/ops/pending-steps.ts);
 * the file name and the SQL to paste are shown for a Super Admin only.
 */
export function PendingStepsPanel({ data }: { data: PendingSteps | null }) {
  return (
    <Section id="database-updates" title="Database updates">
      {data ? (
        <>
          <p className="type-small text-muted-foreground">{stepsSummary(data.steps)}</p>
          <ul className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
            {data.steps.map((s) => (
              <li key={s.id} className="flex min-h-14 min-w-0 items-center gap-4 py-2">
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="type-body font-semibold [overflow-wrap:anywhere]">{s.title}</span>
                  <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">{s.turnsOn}</span>
                  {s.note ? <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">{s.note}</span> : null}
                  {s.file ? <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">File: {s.file}</span> : null}
                  {s.sqlPath && s.state !== "applied" ? (
                    <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">
                      SQL not readable here. Open {s.sqlPath} and paste its contents in the Supabase SQL editor.
                    </span>
                  ) : null}
                </span>
                <span className="flex shrink-0 items-center gap-3">
                  {s.state !== "applied" && s.sql ? <CopySqlButton sql={s.sql} /> : null}
                  <StatusWord tone={WORD[s.state].tone}>{WORD[s.state].label}</StatusWord>
                </span>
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
