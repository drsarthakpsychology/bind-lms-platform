import * as React from "react";
import Link from "next/link";
import { KeyRound, Users } from "lucide-react";

import { Tile, TileGrid } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";

/** The same two numbers as short links in the line under the title, from 1280px: the list gets the height. */
export function StudentNumbersLine({ details, neverIn, filtered }: { details: number; neverIn: number; filtered: boolean }) {
  const cls = "inline-flex min-h-8 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring";
  const line = (
    <span className="hidden xl:inline">
      {filtered ? <>, <Link href="/admin/students" className={cls}>Show everyone</Link></> : details ? <>, <Link href="/admin/students?filter=details" className={cls}>{details} with details to fix</Link></> : null}
      {neverIn ? <>, <Link href="/admin/students/logins" className={cls}>{neverIn} never signed in</Link></> : null}
    </span>
  );
  return <BlocksSwitch next={line} old={null} />;
}

/**
 * Blocks: the two numbers above the student list that lead to a job. The first
 * filters the list on this page (and turns the filter off again), the second
 * opens the logins. Who is quiet or behind is not counted here: that is
 * "Students who need help", one name and one number everywhere. Zero on both: nothing is drawn, the list comes first.
 */
export function StudentNumbers({ details, neverIn, filtered }: { details: number; neverIn: number; /** The list shows only those. */ filtered: boolean }) {
  if (!details && !neverIn && !filtered) return null;
  const tiles = (
    <TileGrid label="To look at" className="ds-tiles-low ds-tiles-fill lg:grid-cols-2! xl:hidden!">
      {details || filtered ? <Tile tone={filtered ? "blue" : "wash"} href={filtered ? "/admin/students" : "/admin/students?filter=details"} icon={<Users />} label="Details to fix" big={details} meta={filtered ? "Show everyone" : undefined} /> : null}
      {neverIn ? <Tile href="/admin/students/logins" icon={<KeyRound />} label="Never signed in" big={neverIn} /> : null}
    </TileGrid>
  );
  return <BlocksSwitch next={tiles} old={null} />;
}
