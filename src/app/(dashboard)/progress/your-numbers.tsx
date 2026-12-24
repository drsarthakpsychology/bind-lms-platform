import { Section, Tile, TileGrid } from "@/components/ds";
import { loadJourney } from "@/lib/journey/model";
import { LEADERBOARD } from "@/lib/standing/boards";

/**
 * The first part of My progress: points this week and all time, days in a row,
 * then hours, lectures and practice in a plain grid. Blank when there is
 * nothing yet. A lectures-only account has no leaderboard, so its tiles are
 * not links.
 */
export async function YourNumbers({ userId, board }: { userId: string; board: boolean }) {
  const { week, points, streak, stats } = await loadJourney(userId);
  const href = board ? LEADERBOARD.href : undefined;
  return (
    <>
      <TileGrid label="My points" className="lg:grid-cols-4!">
        <Tile tone="blue" href={href} label="Points this week" big={week === null ? undefined : String(week)} title={week === null ? "Not loaded" : undefined} meta={board ? "Leaderboard" : undefined} />
        <Tile href={href} label="All time" big={points === null ? undefined : String(points)} title={points === null ? "Not loaded" : undefined} meta="points" />
        <Tile tone="wash" size={2} href={href} label="Days in a row" big={String(streak)} />
      </TileGrid>

      <Section id="numbers" title="Your numbers">
        <dl className="grid min-w-0 grid-cols-2 gap-x-6 gap-y-6 border-y border-[var(--ds-hairline)] py-6 md:grid-cols-3">
          {stats
            .filter((s) => s.key !== "streak")
            .map((s) => (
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
    </>
  );
}
