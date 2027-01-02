/**
 * The quiet numbers under admin Today's queue: things that wait on their own
 * page and are not in the phone app's queue (doubts anybody may answer, email
 * replies, enquiries, calls later today). Pure: today.ts reads the numbers. A
 * null count means it could not be read: the row stays and says so. Zero rows
 * are left out.
 */

import { dueLine } from "@/lib/app-api/contract-crm";

export type AlsoWaiting = { doubts: number | null; replies: number | null; /** People and colleges whose day has come, with new enquiries. One row for all of them. */ toCall: { people: number; colleges: number } | null; /** Calls still to come today. */ calls: number | null };
export type AlsoRow = { key: string; label: string; detail: string; href: string; count: number | null };

/** The day picker, open with this student already picked. */
export const giveDayHref = (cohortId: string | null, userId: string, on?: { date: string; batch: string }): string => `/admin/clinic/opd-day?${cohortId ? `cohort=${cohortId}&` : ""}student=${userId}${on ? `&date=${on.date}&batch=${on.batch}` : ""}`;

export function alsoRows(g: AlsoWaiting, canReply: boolean): AlsoRow[] {
  const rows: AlsoRow[] = [
    { key: "calls", label: "Calls today", detail: "Students you call later today", count: g.calls, href: "/admin/calls" },
    {
      key: "toCall",
      label: "To call today",
      detail: g.toCall ? dueLine(g.toCall.people, g.toCall.colleges).replace(/ to call today$/, "") : "People and colleges",
      count: g.toCall && g.toCall.people + g.toCall.colleges,
      href: g.toCall && !g.toCall.people ? "/admin/people/colleges" : "/admin/people",
    },
    { key: "doubts", label: "Doubts", detail: "No answer yet", count: g.doubts, href: "/admin/doubts?view=open&kind=doubt" },
    { key: "replies", label: "Email replies", detail: canReply ? "Not read yet" : "Not read yet. Only the Super Admin can reply", count: g.replies, href: "/admin/emails?folder=inbox" },
  ];
  return rows.filter((r) => r.count !== 0);
}
