/**
 * The rows of admin Today's one waiting list, in the owner's order. Pure: the
 * loader (today.ts) reads the numbers. A null count means it could not be read:
 * the row stays and says so. Zero rows are left out.
 */

export type CohortWaiting = { id: string; name: string; leave: number | null; daysOff: number | null; changes: number | null; online: number | null; papers: number | null };
export type GlobalWaiting = { submissions: number | null; doubts: number | null; concerns: number | null; replies: number | null; enquiries: number | null; failedEmails: number | null };
export type TodayWaiting = { key: string; label: string; detail: string; href: string; icon: string; count: number | null };

/** Days off OPD are decided on the Leave page and changes of day on the OPD schedule: each count is its page's own. */
export function waitingRows(cohorts: readonly CohortWaiting[], g: GlobalWaiting, canReply: boolean): TodayWaiting[] {
  const rows: TodayWaiting[] = [];
  const many = cohorts.length > 1;
  const per = (key: keyof Omit<CohortWaiting, "id" | "name">, label: string, detail: string, icon: string, href: (id: string) => string) => {
    for (const c of cohorts) rows.push({ key: `${key}-${c.id}`, label: many ? `${label}, ${c.name}` : label, detail, icon, count: c[key], href: href(c.id) });
  };
  per("leave", "Leave", "Classes students asked to miss", "calendarOff", (id) => `/admin/clinic/leave?cohort=${id}`);
  per("daysOff", "OPD leave", "Days students cannot come to OPD", "calendarOff", (id) => `/admin/clinic/leave?cohort=${id}`);
  per("changes", "OPD day changes", "Students asking for another OPD day", "calendar", (id) => `/admin/clinic/schedule?view=requests&cohort=${id}`);
  per("online", "Online", "Students asking to attend online", "play", (id) => `/admin/clinic/online?cohort=${id}`);
  per("papers", "Case PDFs", "Accept or send back", "fileCheck", (id) => `/admin/clinic/opd-board/papers?cohort=${id}`);
  rows.push(
    { key: "submissions", label: "Submitted work", detail: "Lecture tasks to check", icon: "clipboardCheck", count: g.submissions, href: "/admin/submissions?status=pending" },
    { key: "doubts", label: "Doubts", detail: "No answer yet", icon: "doubt", count: g.doubts, href: "/admin/doubts?view=open" },
    { key: "concerns", label: "Private concerns", detail: "Only you and the student see these", icon: "shieldCheck", count: g.concerns, href: "/admin/inbox" },
    { key: "enquiries", label: "Enquiries", detail: "Follow up by tomorrow", icon: "radar", count: g.enquiries, href: "/admin/people?view=follow-up" },
    { key: "replies", label: "Email replies", detail: canReply ? "Not read yet" : "Not read yet. Only the Super Admin can reply", icon: "mail", count: g.replies, href: "/admin/emails?folder=inbox" },
    { key: "failedEmails", label: "Failed emails", detail: "Did not go out", icon: "mail", count: g.failedEmails, href: "/admin/emails?folder=failed" },
  );
  return rows.filter((r) => r.count !== 0);
}

/** The total beside the heading. Rows that could not be read are not guessed. */
export const waitingTotal = (rows: readonly TodayWaiting[]): number => rows.reduce((n, r) => n + (r.count ?? 0), 0);
