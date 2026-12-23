import * as React from "react";
import Link from "next/link";
import { ChevronRight, PlayCircle } from "lucide-react";

import { cn } from "@/lib/utils";
import { AdminPage, Block, Empty, Figures, Status, ViewTabs, link, table } from "./kit";

/**
 * Activity (v2): what students are doing. Two views with their own address
 * (who is on now, and how the week went, ./this-week.tsx). Tables on desktop, rows on
 * phones; numbers sit in one line above the list they describe.
 */
export function ActivityPageV2({ views, view, children }: { views: readonly { id: string; label: string }[]; view: string; children: React.ReactNode }) {
  return (
    <AdminPage title="Activity">
      <ViewTabs label="Activity views" current={view} tabs={views.map((v) => ({ id: v.id, label: v.label, href: `/admin/activity?view=${v.id}` }))} />
      {children}
    </AdminPage>
  );
}

const rowLink = "-mx-2 flex min-h-14 min-w-0 items-center gap-3 rounded-lg px-2 py-2 outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)]";
const rows = "flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]";
const nameLink = "font-semibold underline-offset-4 outline-none hover:underline focus-visible:underline [overflow-wrap:anywhere]";

/* ---------------------------------------------------------------- */
/* Live                                                              */
/* ---------------------------------------------------------------- */

export type LivePerson = { id: string; name: string; meta: string; where: string; watching: boolean; since: string };

export function LiveV2({
  people,
  figures,
  neverIn,
  refresh,
}: {
  people: LivePerson[];
  figures: { value: React.ReactNode; label: string; href?: string }[];
  neverIn: number;
  /** The auto-refresh note (client). */
  refresh: React.ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-[var(--ds-6)]">
      <Figures items={figures} />
      {neverIn ? (
        <p className="type-small">
          <b>{neverIn}</b> student{neverIn === 1 ? " has" : "s have"} never signed in.{" "}
          <Link href="/admin/students/logins" className={link}>Send login links</Link>
        </p>
      ) : null}
      <Block title="On VIBHA now" count={people.length || undefined} action={refresh}>
        {people.length ? (
          <>
            <table className={cn(table.root, "hidden md:table")}>
              <thead>
                <tr>
                  <th scope="col" className={table.th}>Student</th>
                  <th scope="col" className={table.th}>Batch</th>
                  <th scope="col" className={table.th}>Doing</th>
                  <th scope="col" className={cn(table.th, "text-right")}>Since</th>
                </tr>
              </thead>
              <tbody>
                {people.map((l) => (
                  <tr key={l.id} className={table.tr}>
                    <td className={cn(table.td, "w-[30%]")}>
                      <Link href={`/admin/students/${l.id}?tab=activity`} className={nameLink}>{l.name}</Link>
                    </td>
                    <td className={cn(table.td, "text-muted-foreground [overflow-wrap:anywhere]")}>{l.meta}</td>
                    <td className={table.td}>
                      <span className={cn("inline-flex min-w-0 items-center gap-1.5", l.watching && "font-semibold")}>
                        {l.watching ? <PlayCircle className="size-4 shrink-0 text-link" aria-hidden /> : null}
                        <span className="[overflow-wrap:anywhere]">{l.where || "On VIBHA"}</span>
                      </span>
                    </td>
                    <td className={cn(table.td, table.num, "whitespace-nowrap")}>{l.since}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className={cn(rows, "md:hidden")}>
              {people.map((l) => (
                <li key={l.id} className="min-w-0">
                  <Link href={`/admin/students/${l.id}?tab=activity`} className={rowLink}>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <Status tone={l.watching ? "ok" : "info"}><span className="type-body font-semibold">{l.name}</span></Status>
                      <span className="type-small text-muted-foreground [overflow-wrap:anywhere]">
                        {l.where || "On VIBHA"} · since {l.since}
                      </span>
                    </span>
                    <ChevronRight aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <Empty>Nobody is on right now.</Empty>
        )}
      </Block>
    </div>
  );
}
