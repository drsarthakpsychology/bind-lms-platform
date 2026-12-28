/**
 * The rows of admin Today's one waiting list, in the owner's order. Pure: the
 * loader (today.ts) reads the numbers. A null count means it could not be read:
 * the row stays and says so. Zero rows are left out.
 */

export type Waiter = { userId: string; name: string | null };
export type CohortWaiting = { id: string; name: string; /** Everything on the Requests page: leave, OPD leave, online. */ requests: number | null; /** Papers of cases done offline: an OPD day's cases are approved on its session. */ papers: number | null; /** Who the waiting requests and papers are from, one entry for each, oldest first (computers show the first three). */ who?: { requests?: readonly Waiter[]; papers?: readonly Waiter[] }; /** Students who said they are held up today. */ heldUp: number | null; /** Students whose OPD day was taken off and who have no other yet. */ needsDay?: readonly { userId: string; name: string | null }[] };
export type GlobalWaiting = { submissions: number | null; /** Long and short answers sent for marking. */ written: number | null; doubts: number | null; concerns: number | null; replies: number | null; /** Asked, and nobody has dealt with it yet. */ newEnquiries: number | null; /** Follow-ups due. */ enquiries: number | null; /** Calls students booked. */ calls: { today: readonly Waiter[]; toMark: readonly Waiter[] } | null; failedEmails: number | null };
export type TodayWaiting = { key: string; label: string; detail: string; href: string; icon: string; count: number | null; /** "Asha Rao, Dev Patel and 2 more". */ who?: string };

/** The first three people by name, then how many more things are waiting. One person with two requests is named once. */
export function whoLine(list: readonly Waiter[], count: number | null): string | undefined {
  const named = new Map<string, string>();
  for (const w of list) if (named.size < 3 && w.name && !named.has(w.userId)) named.set(w.userId, w.name);
  if (!named.size) return undefined;
  const more = Math.max(0, (count ?? list.length) - list.filter((w) => named.has(w.userId)).length);
  return `${[...named.values()].join(", ")}${more ? ` and ${more} more` : ""}`;
}

/** The day picker, open with this student already picked. */
export const giveDayHref = (cohortId: string | null, userId: string, on?: { date: string; batch: string }): string => `/admin/clinic/opd-day?${cohortId ? `cohort=${cohortId}&` : ""}student=${userId}${on ? `&date=${on.date}&batch=${on.batch}` : ""}`;

export function waitingRows(cohorts: readonly CohortWaiting[], g: GlobalWaiting, canReply: boolean): TodayWaiting[] {
  const rows: TodayWaiting[] = [];
  const many = cohorts.length > 1;
  const per = (key: "heldUp" | "requests" | "papers", label: string, detail: string, icon: string, href: (id: string) => string) => {
    for (const c of cohorts) rows.push({ key: `${key}-${c.id}`, label: many ? `${label}, ${c.name}` : label, detail, icon, count: c[key], href: href(c.id), who: key === "heldUp" ? undefined : whoLine(c.who?.[key] ?? [], c[key]) });
  };
  // First: it is about the next hour.
  per("heldUp", "Held up today", "See who is late and when they reach", "clock", (id) => `/admin/clinic/travel?cohort=${id}`);
  const calls = (key: string, label: string, detail: string, list: readonly Waiter[] | undefined) => rows.push({ key, label, detail, icon: "phone", count: list ? list.length : null, href: "/admin/calls", who: whoLine(list ?? [], list?.length ?? null) });
  // One line when they could not be read, not two that say the same.
  calls("calls", g.calls ? "Calls today" : "Calls", "Students you call today", g.calls?.today);
  if (g.calls) calls("callsToMark", "Calls to mark", "Done, or did not pick up", g.calls.toMark);
  rows.push({ key: "newEnquiries", label: "New enquiries", detail: "Nobody has answered yet", icon: "radar", count: g.newEnquiries, href: "/admin/people?view=new" });
  per("requests", "Requests", "Leave, OPD leave and online", "calendarOff", (id) => `/admin/clinic/requests?cohort=${id}`);
  for (const c of cohorts) {
    const n = c.needsDay?.length ?? 0;
    if (!n) continue;
    const label = n === 1 ? `${c.needsDay![0]!.name ?? "A student"} needs an OPD day` : "Students who need an OPD day";
    rows.push({ key: `needsDay-${c.id}`, label: many ? `${label}, ${c.name}` : label, detail: "Pick a day", icon: "calendar", count: n, href: n === 1 ? giveDayHref(c.id, c.needsDay![0]!.userId) : `/admin/clinic/requests?cohort=${c.id}` });
  }
  per("papers", "Papers of offline cases", "Accept or send back", "fileCheck", (id) => `/admin/clinic/opd-board/papers?cohort=${id}&show=waiting`);
  rows.push(
    { key: "submissions", label: "Submitted work", detail: "Lecture tasks to check", icon: "clipboardCheck", count: g.submissions, href: "/admin/submissions?status=pending" },
    { key: "written", label: "Written answers", detail: "Long and short answers to mark", icon: "clipboardCheck", count: g.written, href: "/admin/submissions/written" },
    { key: "doubts", label: "Doubts", detail: "No answer yet", icon: "doubt", count: g.doubts, href: "/admin/doubts?view=open&kind=doubt" },
    { key: "concerns", label: "Private concerns", detail: "Only you and the student see these", icon: "shieldCheck", count: g.concerns, href: "/admin/doubts?view=concerns" },
    { key: "enquiries", label: "Follow-ups", detail: "People to contact by tomorrow", icon: "radar", count: g.enquiries, href: "/admin/people?view=follow-up" },
    { key: "replies", label: "Email replies", detail: canReply ? "Not read yet" : "Not read yet. Only the Super Admin can reply", icon: "mail", count: g.replies, href: "/admin/emails?folder=inbox" },
    { key: "failedEmails", label: "Failed emails", detail: "Did not go out", icon: "mail", count: g.failedEmails, href: "/admin/emails?folder=failed" },
  );
  return rows.filter((r) => r.count !== 0);
}

/** The total beside the heading. Rows that could not be read are not guessed. */
export const waitingTotal = (rows: readonly TodayWaiting[]): number => rows.reduce((n, r) => n + (r.count ?? 0), 0);
