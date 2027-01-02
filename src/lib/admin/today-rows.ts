/**
 * The quiet numbers under admin Today's queue: things that wait on their own
 * page and are not in the phone app's queue (doubts anybody may answer, email
 * replies, enquiries, calls later today). Pure: today.ts reads the numbers. A
 * null count means it could not be read: the row stays and says so. Zero rows
 * are left out.
 */

export type AlsoWaiting = { doubts: number | null; replies: number | null; /** Asked, and nobody has dealt with it yet. */ newEnquiries: number | null; /** Follow-ups due. */ enquiries: number | null; /** Calls still to come today. */ calls: number | null };
export type AlsoRow = { key: string; label: string; detail: string; href: string; count: number | null };

/** The day picker, open with this student already picked. */
export const giveDayHref = (cohortId: string | null, userId: string, on?: { date: string; batch: string }): string => `/admin/clinic/opd-day?${cohortId ? `cohort=${cohortId}&` : ""}student=${userId}${on ? `&date=${on.date}&batch=${on.batch}` : ""}`;

export function alsoRows(g: AlsoWaiting, canReply: boolean): AlsoRow[] {
  const rows: AlsoRow[] = [
    { key: "calls", label: "Calls today", detail: "Students you call later today", count: g.calls, href: "/admin/calls" },
    { key: "newEnquiries", label: "New enquiries", detail: "Nobody has answered yet", count: g.newEnquiries, href: "/admin/people?view=new" },
    { key: "enquiries", label: "Follow-ups", detail: "People to contact by tomorrow", count: g.enquiries, href: "/admin/people?view=follow-up" },
    { key: "doubts", label: "Doubts", detail: "No answer yet", count: g.doubts, href: "/admin/doubts?view=open&kind=doubt" },
    { key: "replies", label: "Email replies", detail: canReply ? "Not read yet" : "Not read yet. Only the Super Admin can reply", count: g.replies, href: "/admin/emails?folder=inbox" },
  ];
  return rows.filter((r) => r.count !== 0);
}
