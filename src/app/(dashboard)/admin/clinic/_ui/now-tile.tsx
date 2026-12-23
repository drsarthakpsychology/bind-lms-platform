import * as React from "react";
import { CalendarDays, Stethoscope } from "lucide-react";

import { KIND_LABEL, timeRange } from "@/components/clinic/format";
import { BlockMeter, Tile, TileGrid } from "@/components/ds";
import type { ClinicAdminOverview } from "@/lib/clinic/types";
import { isOpdKind } from "@/lib/clinic/scannable";

/**
 * Blocks: the first thing on the admin Clinic page. The session that is on, or
 * the next one today, with who came; one tap opens its code (or, for the OPD,
 * the list to mark). The other pages of the Clinic are the tabs above.
 */
export function NowTile({ s, href, now }: { s: ClinicAdminOverview["sessions"][number] | null; href: string | null; /** Minutes since midnight in India. */ now: number }) {
  if (!s || !href) {
    return (
      <TileGrid label="Now" className="ds-tiles-fill">
        <Tile tone="plain" size={2} art="class" title="No session today" className="ds-tile-hub" />
      </TileGrid>
    );
  }
  const opd = isOpdKind(s.kind);
  const due = Math.max(0, s.counts.expected - s.counts.onLeave);
  const left = Math.max(0, due - s.counts.in);
  const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  const when = now < mins(s.start) ? "Next" : now < mins(s.end) ? "Now" : "Last today";
  const code = href.includes("/code");
  return (
    <TileGrid label="Now" className="ds-tiles-fill">
      <Tile
        tone="blue"
        size={2}
        art={opd ? "opd" : code ? "scan" : "class"}
        href={href}
        icon={opd ? <Stethoscope /> : <CalendarDays />}
        label={`${when}: ${s.title || KIND_LABEL[s.kind]}`}
        aside={timeRange(s.start, s.end)}
        big={due ? `${s.counts.in}/${due}` : "0"}
        meta={
          <>
            {!due ? "Nobody is due" : left ? `${left} not in yet` : "Everyone is in"}
            <span className="block">{opd ? "Tap to mark who came" : code ? "Tap to show the code" : "Tap to open"}</span>
          </>
        }
      >
        {due ? <BlockMeter done={s.counts.in} total={due} label={`${s.counts.in} of ${due} in`} /> : null}
      </Tile>
    </TileGrid>
  );
}
