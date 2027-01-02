import type { NavItem } from "@/components/navigation/nav-items";

/**
 * The admin side's one list of places. Plain data, no React. The sidebar, the
 * phone bar, the tabs at the top of a place, the More screen, breadcrumbs and
 * search are all views of it, so a page is written down once and they always
 * agree. The five tabs and More are the same as in the phone app.
 *
 * Old addresses all keep working: a page that moved only lights another place.
 */

export type AdminPage = {
  href: string;
  /** Plain words, the page's own title where possible. */
  label: string;
  /** One short line: what the page is for (shown in search and on More). */
  hint?: string;
  /** Key into NAV_ICONS (nav-items.tsx). */
  icon: string;
  /** Other words people type for this page. */
  keywords?: string[];
  /** Offered before anything is typed in search (the jobs done most days). */
  start?: boolean;
  /** Super Admin only: a View Admin is sent away from it, so it is never offered. */
  superOnly?: boolean;
};

/**
 * One tab of a place. `sub` pages sit in a second row under it. `inside` pages
 * are opened from the tab's own page (the OPD steps), so they light the tab and
 * are not a second row for the same thing. `prefixes` are addresses with no
 * page of their own in the menu (one session, an old address).
 */
export type PlaceTab = AdminPage & {
  sub?: AdminPage[];
  inside?: AdminPage[];
  prefixes?: string[];
  /** Said on the tab when it stands for several pages. */
  tabLabel?: string;
  /** Used now and then: under the three dots at the end of the row, so the row holds five at most. */
  rare?: true;
};

/** `group`: a heading. Only More has them: its tabs are those of one heading. */
export type PlaceGroup = { title?: string; tabs: PlaceTab[] };
export type AdminPlace = { key: string; label: string; icon: string; href: string; /** One of the five tabs of the phone. */ bar: boolean; groups: PlaceGroup[] };

export const ADMIN_PLACES: AdminPlace[] = [
  {
    key: "today",
    label: "Today",
    icon: "home",
    href: "/admin",
    bar: true,
    groups: [{ tabs: [{ href: "/admin", label: "Today", hint: "What needs you today", icon: "home", keywords: ["home", "overview", "today", "dashboard", "to do", "waiting"], start: true }] }],
  },
  {
    key: "students",
    label: "Students",
    icon: "users",
    href: "/admin/students",
    bar: true,
    groups: [
      {
        tabs: [
          {
            href: "/admin/students", label: "Students", hint: "Find a student, their record and access", icon: "users", keywords: ["all students", "student", "roster", "people", "roll number"], start: true,
            inside: [{ href: "/admin/students/add", label: "Add students", hint: "New accounts, by name or from a file", icon: "user", keywords: ["add", "new student", "invite", "enrol", "import", "csv"] }],
          },
          { href: "/admin/cohorts", label: "Batches", hint: "Batches and who is in them", icon: "layers", keywords: ["batch", "cohort", "group"] },
          {
            href: "/admin/activity", label: "Activity", hint: "Who is on, hours and how the week went", icon: "activity", keywords: ["live", "hours", "engagement", "tracker", "time", "watched", "analytics", "this week", "who is on"],
            sub: [{ href: "/admin/pulse", label: "Students who need help", hint: "Attendance, cases, assignments and who has gone quiet", icon: "heartPulse", keywords: ["who needs a nudge", "quiet", "behind", "nudge", "pulse", "needs help"] }],
          },
          { href: "/admin/access", label: "Access for many", hint: "Open or close parts for a whole batch", icon: "key", keywords: ["block", "unblock", "access"], rare: true },
          { href: "/admin/students/logins", label: "Logins", hint: "Setup links and who never signed in", icon: "key", keywords: ["password", "login", "setup link", "setup", "invite", "credentials"], rare: true },
          { href: "/admin/remove", label: "Ended, and asked to delete", hint: "Reopen someone, or answer a request to delete an account", icon: "user", keywords: ["delete", "remove", "restore", "end", "reopen", "batch"], rare: true },
        ],
      },
    ],
  },
  {
    key: "opd",
    label: "OPD",
    icon: "stethoscope",
    href: "/admin/clinic/opd-board",
    bar: true,
    groups: [
      {
        tabs: [
          {
            href: "/admin/clinic/opd-board", label: "OPD", hint: "OPD steps: teams, numbers, schedule, publish", icon: "stethoscope", keywords: ["opd", "rota", "roster", "morning", "evening", "before", "settings"], start: true,
            inside: [
              { href: "/admin/clinic/opd-day", label: "OPD calendar", hint: "Who comes on each day, past and coming", icon: "calendar", keywords: ["day view", "calendar", "week", "seat", "yesterday"] },
              { href: "/admin/clinic/opd-board/papers", label: "Case papers", hint: "Accept or send back the cases students sent", icon: "fileCheck", keywords: ["opd attendance", "opd case papers", "papers", "pdf", "case paper", "upload", "review"] },
              { href: "/admin/clinic/schedule", label: "OPD schedule", hint: "Who goes on which day", icon: "calendar", keywords: ["schedule", "days", "dates away", "time of day"] },
              { href: "/admin/clinic/teams", label: "OPD teams", hint: "Teams, team leads and travel partners", icon: "users", keywords: ["team", "lead", "travel partner"] },
              { href: "/admin/clinic/travel", label: "Travel", hint: "Who comes with whom, guests, and who is held up", icon: "users", keywords: ["travel", "guest", "late", "held up", "delay", "return", "partner"] },
              { href: "/admin/clinic/opd", label: "OPD days", hint: "Seats and settings for OPD days", icon: "clipboardList", keywords: ["opd cases", "cases", "case count", "log"] },
              { href: "/admin/clinic/team-updates", label: "Team updates", hint: "What teams wrote to each other", icon: "users", keywords: ["team messages", "updates"] },
            ],
          },
          { href: "/admin/clinic", label: "Clinic", hint: "Today's sessions, the calendar and who came", icon: "calendar", keywords: ["clinic today", "clinic", "today", "qr", "code", "start session"], start: true },
          { href: "/admin/clinic/requests", label: "Requests", hint: "Leave, OPD leave and online", icon: "calendarOff", keywords: ["leave requests", "online attendance", "online classes", "leave", "opd leave", "online", "absent", "holiday"], start: true, prefixes: ["/admin/clinic/online"] },
          { href: "/admin/clinic/trackers", label: "Clinic progress", hint: "Hours, cases and logs per student", icon: "chart", keywords: ["trackers", "patients seen", "tracker", "progress", "logs due"] },
          { href: "/admin/clinic/allowances", label: "Leaves allowed", hint: "How many leaves each student may take", icon: "calendarOff", keywords: ["allowance", "leave limit"], rare: true },
        ],
      },
    ],
  },
  {
    key: "teaching",
    label: "Teaching",
    icon: "bookOpen",
    href: "/admin/clinic/timetable",
    bar: true,
    groups: [
      {
        tabs: [
          { href: "/admin/clinic/timetable", label: "Sessions", hint: "The timetable and one-off sessions", icon: "calendar", keywords: ["timetable", "session", "class", "add session"] },
          { href: "/admin/clinic/attendance", label: "Attendance", hint: "Mark or fix attendance", icon: "scan", keywords: ["present", "absent", "mark", "scan", "qr"] },
          { href: "/admin/courses", label: "Courses and lectures", tabLabel: "Courses", hint: "Add, change and order lectures", icon: "bookOpen", keywords: ["course", "lecture", "video", "upload", "lesson", "content"], start: true },
          {
            href: "/admin/submissions", label: "Submitted work", tabLabel: "Work to check", hint: "Work students handed in", icon: "clipboardCheck", keywords: ["review submissions", "submissions", "grade", "marks", "assignment", "homework", "hand in", "work to check"], start: true,
            sub: [
              { href: "/admin/submissions/written", label: "Written answers", hint: "Long and short answers to mark", icon: "clipboardCheck", keywords: ["long answers", "short answers", "essay", "marking"] },
              { href: "/admin/sim-review", label: "Practice sessions", hint: "Practice patients students spoke to, to review", icon: "stethoscope", keywords: ["practice reviews", "simulated patient", "ai patient", "transcript", "review practice sessions"] },
            ],
            // Opens by its address only, while the AI patient is off.
            prefixes: ["/admin/ai-cases"],
          },
          { href: "/admin/lab", label: "Lab work", hint: "Practicals and reports", icon: "sparkles", keywords: ["lab", "practical", "experiment"] },
          { href: "/admin/learning", label: "Learning insights", hint: "What the class finds hard", icon: "chart", keywords: ["insights", "weak topics", "the class"], rare: true },
        ],
      },
    ],
  },
  {
    key: "messages",
    label: "Messages",
    icon: "mail",
    href: "/admin/emails",
    bar: true,
    groups: [
      {
        tabs: [
          { href: "/admin/emails", label: "Messages", hint: "Emails, notices and replies", icon: "mail", keywords: ["email", "mail", "inbox", "sent", "replies", "campaign", "notify", "announce", "send", "compose", "whatsapp"], start: true },
          { href: "/admin/doubts", label: "Doubts and concerns", tabLabel: "Doubts", hint: "Questions and private worries students sent", icon: "doubt", keywords: ["questions", "complaints", "answer", "inbox", "reply", "unanswered", "concerns", "report", "reported"], start: true },
          { href: "/admin/calls", label: "Calls", hint: "Calls students booked with you, and your hours", icon: "phone", keywords: ["appointment", "book a call", "call", "slots", "meeting", "phone", "my hours"], start: true },
          { href: "/admin/nudge", label: "Nudge students", hint: "Remind students about PDFs, assignments, attendance or anything", icon: "radar", keywords: ["nudge", "remind", "reminder", "notice", "pdf", "not sent"], start: true },
          { href: "/admin/forms", label: "Forms", hint: "Forms, answers and who answered", icon: "clipboardList", keywords: ["survey", "google form", "answers"] },
        ],
      },
    ],
  },
  {
    key: "more",
    label: "More",
    icon: "more",
    href: "/admin/more",
    bar: false,
    groups: [
      {
        title: "Admissions",
        tabs: [
          { href: "/admin/people", label: "Enquiries", hint: "People who asked about joining", icon: "radar", keywords: ["people", "people pipeline", "pipeline", "leads", "follow up", "crm", "enquiry", "contacted", "admissions"] },
          { href: "/admin/people/colleges", label: "Colleges", hint: "Colleges to call, and how far each one is", icon: "bookOpen", keywords: ["college", "colleges", "university", "school", "partner", "agreement", "outreach"] },
          { href: "/admin/people/week", label: "This week", hint: "New people, talks, paid and colleges in numbers", icon: "chart", keywords: ["numbers", "monday", "funnel", "leads", "paid", "week"] },
          { href: "/admin/requests", label: "Where people stop", hint: "Pages where people get stuck", icon: "activity", keywords: ["requests", "funnel", "drop off"] },
        ],
      },
      {
        title: "Certificates and letters",
        tabs: [
          { href: "/admin/credentials/studio", label: "Give a certificate", hint: "Make and send certificates", icon: "award", keywords: ["certificate", "issue", "credential", "credentials"], start: true, prefixes: ["/admin/credentials"] },
          { href: "/admin/credentials/requests", label: "Letters, certificates, data", hint: "What students asked for", icon: "fileCheck", keywords: ["letter of recommendation", "lor", "printed certificate", "post", "my data", "request"] },
          { href: "/admin/credentials/issued", label: "Certificates given", hint: "Every certificate sent, and revoke", icon: "award", keywords: ["issued", "revoke", "sent"] },
          { href: "/admin/credentials/types", label: "Certificate types and badges", hint: "The kinds of certificates and badges", icon: "medal", keywords: ["badge", "achievement", "type", "template"] },
          { href: "/admin/credentials/settings", label: "Certificate settings", hint: "Signatures and wording", icon: "settings", keywords: ["signature", "seal"] },
        ],
      },
      {
        title: "Settings",
        tabs: [
          { href: "/admin/flags", label: "What students can open", hint: "Switch parts of VIBHA on or off", icon: "toggle", keywords: ["what's live", "flags", "features", "switches", "unlock", "lock", "tools"] },
          {
            href: "/admin/website", label: "Your website", hint: "Seats left, start, fee, numbers and contact on the public website", icon: "flag", keywords: ["website", "homepage", "seats", "price", "fee", "cohort", "announcement", "address", "whatsapp", "trained"], start: true,
            sub: [{ href: "/admin/website/words", label: "Students' own words", hint: "Read what they wrote, and choose what the website shows", icon: "mail", keywords: ["testimonials", "words", "reviews", "quotes", "feedback"] }],
          },
          { href: "/admin/management", label: "Admins", hint: "Who can use the admin side", icon: "shieldCheck", keywords: ["staff", "permissions", "view admin"], superOnly: true },
          { href: "/admin/infra", label: "Usage and AI", hint: "How full storage is, and AI providers", icon: "gauge", keywords: ["infra", "infrastructure", "system", "storage", "database", "usage", "limits"] },
          { href: "/settings", label: "My settings", hint: "Your own account and display", icon: "settings", keywords: ["account", "password", "dark mode"] },
          { href: "/admin/tools", label: "Support key", hint: "A key for support", icon: "wrench", keywords: ["tools", "support"], rare: true },
        ],
      },
    ],
  },
];

/** Things search can start that are not a page of their own: a folder or a panel of one. */
export const ADMIN_ACTIONS: (Omit<AdminPage, "icon"> & { id: string })[] = [
  { id: "ad-add-panel", label: "Add people…", hint: "Paste names or emails, pick a batch, send login email", href: "?add=people", keywords: ["add students", "add to cohort", "add to batch", "new student", "invite", "enrol", "bulk"] },
  { id: "ad-add", label: "Add students (upload a file)", href: "/admin/students/add?way=file", keywords: ["import", "csv", "spreadsheet", "bulk"] },
  { id: "ad-inbox", label: "Reply to doubts", hint: "Doubts and concerns waiting for you", href: "/admin/doubts?view=open", keywords: ["inbox", "doubts", "answer", "reply", "concerns", "unanswered", "questions"] },
  { id: "ad-message", label: "Message…", hint: "Send a message to students (in the app, email optional)", href: "/admin/emails?folder=notify", keywords: ["message", "notify", "notification", "bell", "tell", "announce", "send", "message students", "text students", "nudge"] },
  { id: "ad-compose", label: "Compose email", href: "/admin/emails?folder=compose", keywords: ["new email", "write", "send"] },
  { id: "ad-failed", label: "Failed emails (retry)", href: "/admin/emails?folder=failed", keywords: ["retry", "bounced", "error"] },
];

/* ---------------------------------------------------------------- */
/* Views                                                             */
/* ---------------------------------------------------------------- */

// Marked pure so a student's page, which never asks for them, leaves the admin menu out.
const pagesOf = (t: PlaceTab): AdminPage[] => [t, ...(t.sub ?? []), ...(t.inside ?? [])];
const tabsOf = (p: AdminPlace): PlaceTab[] => p.groups.flatMap((g) => g.tabs);
const may = (viewOnly: boolean) => (p: AdminPage) => !(viewOnly && p.superOnly);

/** Every page of the menu, in order, with the place (or the heading in More) it stands under. */
export const ADMIN_PAGES: (AdminPage & { under: string })[] = /* @__PURE__ */ ADMIN_PLACES.flatMap((p) => p.groups.flatMap((g) => g.tabs.flatMap((t) => pagesOf(t).map((x) => ({ ...x, under: g.title ?? p.label })))));

/** Every address a tab answers for. */
const addresses = (t: PlaceTab): string[] => [...pagesOf(t).map((x) => x.href), ...(t.prefixes ?? [])];

const placeItem = (p: AdminPlace): NavItem => ({ href: p.href, label: p.label, icon: p.icon, exact: p.key === "today", match: tabsOf(p).flatMap(addresses).filter((h) => h !== p.href) });

/** The sidebar and the tablet menu: the six places. */
export const ADMIN_PLACE_ITEMS: NavItem[] = /* @__PURE__ */ ADMIN_PLACES.map(placeItem);

/** The phone bar: the app's five tabs. More opens from the top of every page, as in the app. */
export const ADMIN_BAR_ITEMS: NavItem[] = /* @__PURE__ */ ADMIN_PLACES.filter((p) => p.bar).map(placeItem);

/** The More screen: its headings and their pages. */
export function adminMoreGroups(viewOnly: boolean): { title: string; rows: AdminPage[] }[] {
  return ADMIN_PLACES.filter((p) => !p.bar).flatMap((p) => p.groups.map((g) => ({ title: g.title ?? p.label, rows: g.tabs.flatMap(pagesOf).filter(may(viewOnly)) })));
}

const under = (path: string, p: string) => path === p || (p !== "/admin" && path.startsWith(`${p}/`));

/** The place, heading and tab a page belongs to: the longest address wins. */
function find(pathname: string): { place: AdminPlace; group: PlaceGroup; tab: PlaceTab; page: string } | null {
  let best: { place: AdminPlace; group: PlaceGroup; tab: PlaceTab; page: string } | null = null;
  for (const place of ADMIN_PLACES) for (const group of place.groups) for (const tab of group.tabs) for (const page of addresses(tab)) if (under(pathname, page) && (!best || page.length > best.page.length)) best = { place, group, tab, page };
  return best;
}

/** Which place a page belongs to (breadcrumbs). */
export function adminPlaceOf(pathname: string): AdminPlace | null {
  return find(pathname)?.place ?? ADMIN_PLACES.find((p) => p.href === pathname) ?? null;
}

export type TabLink = { href: string; label: string; current: boolean; rare?: boolean };

/** The tabs at the top of a page, and the second row under the open tab (empty when there is only one page). `title` names the row. */
export function adminPlaceTabs(pathname: string, viewOnly = false): { title: string; tabs: TabLink[]; sub: TabLink[] } | null {
  const at = find(pathname);
  if (!at) return null;
  const { place, group, tab, page } = at;
  const allowed = may(viewOnly);
  const tabs = group.tabs.filter(allowed).map((t) => ({ href: t.href, label: t.tabLabel ?? t.label, current: t === tab, rare: t.rare }));
  const row = tab.sub ? [tab, ...tab.sub].filter(allowed) : [];
  const sub = row.map((p) => ({ href: p.href, label: p.label, current: p.href === page || (p === tab && !tab.sub!.some((s) => s.href === page)) }));
  return { title: group.title ?? place.label, tabs: tabs.length > 1 ? tabs : [], sub };
}
