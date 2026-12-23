import * as React from "react";
import { KeyRound, Users } from "lucide-react";

import { Tile, TileGrid } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";

/**
 * Blocks: the two numbers above the student list that lead to a job. The first
 * filters the list on this page (and turns the filter off again), the second
 * opens the logins. Zero on both: nothing is drawn, the list comes first.
 */
export function StudentNumbers({ attention, neverIn, filtered }: { attention: number; neverIn: number; /** The list shows only those who need attention. */ filtered: boolean }) {
  if (!attention && !neverIn && !filtered) return null;
  const tiles = (
    <TileGrid label="To look at" className="ds-tiles-low ds-tiles-fill lg:grid-cols-2!">
      {attention || filtered ? <Tile tone={filtered ? "blue" : "wash"} href={filtered ? "/admin/students" : "/admin/students?filter=attention"} icon={<Users />} label="Need attention" big={attention} meta={filtered ? "Tap to show everyone" : undefined} /> : null}
      {neverIn ? <Tile href="/admin/students/logins" icon={<KeyRound />} label="Never signed in" big={neverIn} /> : null}
    </TileGrid>
  );
  return <BlocksSwitch next={tiles} old={null} />;
}
