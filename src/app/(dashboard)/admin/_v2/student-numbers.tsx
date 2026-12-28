import * as React from "react";
import Link from "next/link";
import { FileSignature, KeyRound, Phone, Users } from "lucide-react";

import { Tile, TileGrid } from "@/components/ds";
import { BlocksSwitch } from "@/components/ds/v2";

/** The same two numbers as short links in the line under the title, from 1280px: the list gets the height. */
type Numbers = { details: number; neverIn: number; /** The list shows only those with details to fix. */ filtered: boolean; /** Signed in, and still without a mobile number. */ noNumber?: number; /** Have a number, but have not seen the page that says who sees it. Null: not switched on yet. */ notSeen?: number | null; onlyNumber?: boolean; /** Under 18 without a parent's yes, and those nobody asked. Null: not switched on, or not for this admin. */ parent?: { missing: number; ask: number; only: "parent" | "parent-ask" | null } | null };

const line = "inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring xl:min-h-8";

export function StudentNumbersLine({ details, neverIn, filtered, noNumber = 0, onlyNumber = false, parent = null }: Numbers) {
  const cls = "inline-flex min-h-8 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring";
  const words = (
    <span className="hidden xl:inline">
      {filtered || onlyNumber || parent?.only ? <>, <Link href="/admin/students" className={cls}>Show everyone</Link></> : details ? <>, <Link href="/admin/students?filter=details" className={cls}>{details} with details to fix</Link></> : null}
      {noNumber && !onlyNumber ? <>, <Link href="/admin/students?filter=number" className={cls}>{noNumber} without a number</Link></> : null}
      {parent?.missing && !parent.only ? <>, <Link href="/admin/students?filter=parent" className={cls}>{parent.missing} without a parent&apos;s yes</Link></> : null}
      {neverIn ? <>, <Link href="/admin/students/logins" className={cls}>{neverIn} never signed in</Link></> : null}
    </span>
  );
  return <BlocksSwitch next={words} old={null} />;
}

/**
 * Blocks: the two numbers above the student list that lead to a job. The first
 * filters the list on this page (and turns the filter off again), the second
 * opens the logins. Who is quiet or behind is not counted here: that is
 * "Students who need help", one name and one number everywhere. Zero on both: nothing is drawn, the list comes first.
 */
export function StudentNumbers({ details, neverIn, filtered, noNumber = 0, notSeen = null, onlyNumber = false, parent = null }: Numbers) {
  const parentTile = parent?.missing || parent?.only === "parent";
  const any = details || neverIn || filtered || noNumber || onlyNumber || parentTile;
  if (!any && !notSeen && !parent?.ask && !parent?.only) return null;
  const tiles = (
    <TileGrid label="To look at" className="ds-tiles-low ds-tiles-fill lg:grid-cols-2! xl:hidden!">
      {details || filtered ? <Tile tone={filtered ? "blue" : "wash"} href={filtered ? "/admin/students" : "/admin/students?filter=details"} icon={<Users />} label="Details to fix" big={details} meta={filtered ? "Show everyone" : undefined} /> : null}
      {noNumber || onlyNumber ? <Tile tone={onlyNumber ? "blue" : "wash"} href={onlyNumber ? "/admin/students" : "/admin/students?filter=number"} icon={<Phone />} label="No number yet" big={noNumber} meta={onlyNumber ? "Show everyone" : undefined} /> : null}
      {parentTile ? <Tile tone={parent.only === "parent" ? "blue" : "wash"} href={parent.only === "parent" ? "/admin/students" : "/admin/students?filter=parent"} icon={<FileSignature />} label="Parent's yes missing" big={parent.missing} meta={parent.only === "parent" ? "Show everyone" : undefined} /> : null}
      {neverIn ? <Tile href="/admin/students/logins" icon={<KeyRound />} label="Never signed in" big={neverIn} /> : null}
    </TileGrid>
  );
  return (
    <>
      <BlocksSwitch next={any ? tiles : null} old={null} />
      {notSeen ? <p className="type-small text-muted-foreground">{notSeen === 1 ? "1 student has" : `${notSeen} students have`} not seen the page about their number yet, so their team does not see it.</p> : null}
      {parent?.only === "parent-ask" ? (
        <p className="type-small text-muted-foreground">
          Open a student and answer &ldquo;Under 18 when joining&rdquo;. <Link href="/admin/students" className={line}>Show everyone</Link>
        </p>
      ) : parent?.ask && !parent.only ? (
        <p className="type-small text-muted-foreground">
          Under 18 when joining: <Link href="/admin/students?filter=parent-ask" className={line}>{parent.ask} not asked yet</Link>
        </p>
      ) : null}
    </>
  );
}
