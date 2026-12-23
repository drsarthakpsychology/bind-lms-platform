import { PageFrame, Section, Tile, TileGrid } from "@/components/ds";
import { LEADERBOARD } from "@/lib/standing/boards";

export type JourneyStat = { label: string; value: string; sub?: string };

/**
 * My journey (new design). One purpose: your own numbers. The two numbers of
 * the leaderboard lead and open it, the others sit in a plain grid.
 */
export function JourneyV2({ week, points, streak, stats }: { week: number | null; points: number | null; streak: number; stats: JourneyStat[] }) {
  return (
    <PageFrame title="My journey" area="me" lead="Private to you and your faculty.">
      <TileGrid label="My points" className="lg:grid-cols-4!">
        <Tile tone="blue" href={LEADERBOARD.href} label="Points this week" big={week === null ? undefined : String(week)} title={week === null ? "Not loaded" : undefined} meta="Leaderboard" />
        <Tile href={LEADERBOARD.href} label="All time" big={points === null ? undefined : String(points)} title={points === null ? "Not loaded" : undefined} meta="points" />
        <Tile tone="wash" size={2} href={LEADERBOARD.href} label="Days in a row" big={String(streak)} />
      </TileGrid>

      <Section id="numbers" title="Your numbers">
        <dl className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-6 border-y border-[var(--ds-hairline)] py-6 md:grid-cols-3">
          {stats.map((s) => (
            <div key={s.label} className="flex min-w-0 flex-col-reverse">
              <dt className="flex min-w-0 flex-col">
                <span className="type-small font-semibold [overflow-wrap:anywhere]">{s.label}</span>
                {s.sub ? <span className="type-caption text-muted-foreground [overflow-wrap:anywhere]">{s.sub}</span> : null}
              </dt>
              <dd className="type-h2 type-num [overflow-wrap:anywhere]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </PageFrame>
  );
}
