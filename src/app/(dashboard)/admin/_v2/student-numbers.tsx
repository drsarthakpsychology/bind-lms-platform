import * as React from "react";
import Link from "next/link";

import { BlocksSwitch } from "@/components/ds/v2";

type Numbers = { details: number; neverIn: number; /** The list shows only those with details to fix. */ filtered: boolean; /** Signed in, and still without a mobile number. */ noNumber?: number; /** Have a number, but have not seen the page that says who sees it. Null: not switched on yet. */ notSeen?: number | null; onlyNumber?: boolean; /** Under 18 without a parent's yes, and those nobody asked. Null: not switched on, or not for this admin. */ parent?: { missing: number; ask: number; only: "parent" | "parent-ask" | null } | null };

const line = "inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-8";

/**
 * The numbers that lead to a job, as short links in the one line under the title. Most filter the list on this page,
 * and "Show everyone" turns that off; the last opens the logins. Zero is not said. Who is quiet or behind is not
 * counted here: that is "Students who need help", one name and one number everywhere.
 */
export function StudentNumbersLine({ details, neverIn, filtered, noNumber = 0, onlyNumber = false, parent = null }: Numbers) {
  const jobs = [
    filtered || onlyNumber || parent?.only ? { href: "/admin/students", words: "Show everyone" } : null,
    details && !filtered ? { href: "/admin/students?filter=details", words: `${details} with details to fix` } : null,
    noNumber && !onlyNumber ? { href: "/admin/students?filter=number", words: `${noNumber} without a number` } : null,
    parent?.missing && !parent.only ? { href: "/admin/students?filter=parent", words: `${parent.missing} without a parent\u2019s yes` } : null,
    parent?.ask && !parent.only ? { href: "/admin/students?filter=parent-ask", words: `${parent.ask} under 18 not asked yet` } : null,
    neverIn ? { href: "/admin/students/logins", words: `${neverIn} never signed in` } : null,
  ].filter((x) => x !== null);
  const words = jobs.length ? (
    <span className="flex min-w-0 flex-wrap items-center gap-x-4">
      {jobs.map((j) => (
        <Link key={j.href} href={j.href} className={line}>
          {j.words}
        </Link>
      ))}
    </span>
  ) : null;
  return <BlocksSwitch next={words} old={null} />;
}

/** What is only good to know, above the list. */
export function StudentNumbers({ notSeen = null, parent = null }: Pick<Numbers, "notSeen" | "parent">) {
  if (!notSeen && parent?.only !== "parent-ask") return null;
  return (
    <>
      {notSeen ? <p className="type-small text-muted-foreground">{notSeen === 1 ? "1 number is" : `${notSeen} numbers are`} not shared with the team yet.</p> : null}
      {parent?.only === "parent-ask" ? <p className="type-small text-muted-foreground">Open a student and answer &ldquo;Under 18 when joining&rdquo;.</p> : null}
    </>
  );
}
