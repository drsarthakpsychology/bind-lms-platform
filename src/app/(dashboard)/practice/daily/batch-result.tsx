import { batchShares, type CohortStats } from "@/lib/games/daily/engine";
import { cn } from "@/lib/utils";

/**
 * How the whole batch did today, after the student has answered: one bar cut
 * into shares, mine marked. Shares only, never a number of students; with too
 * few finished it says so instead (engine.ts batchShares).
 */
export type BatchToday = CohortStats & { scope: "batch" | "everyone"; mine?: "quick" | "solved" | "missed" | null };

const PARTS = [
  { id: "quick", label: "Solved early", fill: "bg-(--tile-blue,var(--brand))" },
  { id: "solved", label: "Solved", fill: "bg-[color-mix(in_srgb,var(--tile-blue,var(--brand))_45%,var(--background))]" },
  { id: "missed", label: "Not solved", fill: "bg-(--ds-track,var(--ds-hairline))" },
] as const;

export function BatchResult({ stats, className }: { stats: BatchToday; className?: string }) {
  const s = batchShares(stats);
  const who = stats.scope === "batch" ? "Your batch today" : "Everyone today";
  if (!s) return <p className={cn("type-small text-muted-foreground", className)}>Your batch&apos;s result shows here once more of them have finished today&apos;s case.</p>;
  return (
    <section aria-label={who} className={cn("flex min-w-0 flex-col gap-3 text-left", className)}>
      <h3 className="type-body font-bold">{who}</h3>
      <div aria-hidden className="flex h-9 gap-[3px] overflow-hidden rounded-(--ds-radius)">
        {PARTS.map((p, i) =>
          s[p.id] > 0 ? <span key={p.id} style={{ flexGrow: s[p.id], ["--b" as string]: i }} className={cn("min-w-1.5 basis-0 rounded-[4px] motion-safe:[animation:look-block_420ms_var(--look-spring)_calc(120ms+var(--b)*90ms)_backwards]", p.fill)} /> : null,
        )}
      </div>
      <ul className="grid grid-cols-3 gap-3">
        {PARTS.map((p) => (
          <li key={p.id} className="flex min-w-0 flex-col">
            <span className="flex items-center gap-1.5">
              <span aria-hidden className={cn("size-3 shrink-0 rounded-[3px]", p.fill)} />
              <span className="type-h3 type-num">{s[p.id]}%</span>
            </span>
            <span className="type-small [overflow-wrap:anywhere]">{p.label}</span>
            {stats.mine === p.id ? <span className="type-small font-bold text-link">You are here</span> : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
