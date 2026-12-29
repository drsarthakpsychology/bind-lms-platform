import { blockedBy } from "@/lib/access/features";
import type { NavItem } from "@/components/navigation/nav-items";
import { adminV2SidebarItems } from "@/components/navigation/v2-config";

/**
 * Icons are referenced by string name (keys into NAV_ICONS in nav-items.tsx),
 * not by component reference: the config is imported into Server Components
 * and passed to a Client Component, and function values can't be serialized
 * across that boundary.
 */
export const STUDENT_ITEMS: NavItem[] = [
  // The approved student menu (plan section 8, 7 Nov 2026). One place per job.
  { href: "/dashboard", label: "Home", icon: "home", exact: true },
  { href: "/study", label: "Study", icon: "bookOpen" },
  { href: "/courses", label: "Lectures", icon: "play" },
  { href: "/assignments", label: "My tasks", short: "Tasks", icon: "clipboardCheck" },
  // Medicines sits next to Exam Prep (both are "look it up and revise").
  { href: "/practice/medicines", label: "Medicines", icon: "pill" },
  // Psychology Entrance & Competitive Exam Preparation: short label here; the page title carries the full name.
  { href: "/prep", label: "Exam Prep", icon: "target" },
  { href: "/practice", label: "Practice", icon: "stethoscope" },
  { href: "/games", label: "Games", icon: "gamepad" },
  { href: "/progress", label: "Progress", icon: "chart", section: "More" },
  { href: "/doubts", label: "Doubts", icon: "doubt", section: "More" },
  { href: "/help", label: "Help", icon: "help", section: "More" },
  { href: "/achievements", label: "Achievements", short: "Badges", icon: "award", section: "More" },
  { href: "/leaderboard", label: "Leaderboard", short: "Ranks", icon: "trophy", section: "More" },
  { href: "/reflect", label: "Journal", icon: "notebook", section: "More", flag: "journal" },
  // Not menu places of their own (owner-approved menu, Nov 2026): My journey
  // opens from Progress, the batch Wall from Doubts (navigation/sections.ts).
];

/**
 * Lectures-only accounts: lectures, their tasks, their doubts board and their journey.
 * (Full accounts get everything above.)
 */
export const LECTURE_ONLY_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", exact: true },
  { href: "/courses", label: "Lectures", icon: "play" },
  { href: "/assignments", label: "My tasks", short: "Tasks", icon: "clipboardCheck" },
  { href: "/doubts", label: "Doubts", icon: "doubt" },
  { href: "/journey", label: "My journey", icon: "route" },
];

/**
 * Drop items whose feature switch is not on, so the menu never opens a
 * "Not unlocked yet" page. Items without a switch always show.
 */
export function withFlags(items: NavItem[], flags: Record<string, string> = {}): NavItem[] {
  return items.filter((i) => !i.flag || flags[i.flag] === "unlocked");
}

/** The student menu for this account: lectures-only or full, Study on or off, switches, blocks. */
export function studentItems({ scope = "full", showStudy = false, blocked = [], flags = {} }: { scope?: "full" | "lectures_only"; showStudy?: boolean; blocked?: string[]; flags?: Record<string, string> }): NavItem[] {
  return withFlags(withoutBlocked(withStudy(scope === "lectures_only" ? LECTURE_ONLY_ITEMS : STUDENT_ITEMS, showStudy), blocked), flags);
}

/**
 * Point every "Lectures" item (href /courses) at `href`: the one course a
 * student has (lib/courses/lectures-href.ts), so the tap lands on the course
 * with no redirect. The item still lights up anywhere under /courses. With
 * "/courses" (no course, or several) the items are returned unchanged.
 */
export function withLecturesHref<T extends { href: string; match?: string[] }>(items: T[], href: string | null | undefined): T[] {
  if (!href || href === "/courses" || !href.startsWith("/courses/")) return items;
  return items.map((i) => (i.href === "/courses" ? { ...i, href, match: [...new Set(["/courses", ...(i.match ?? [])])] } : i));
}

/** Drop menu items for sections switched off for this student. */
export function withoutBlocked(items: NavItem[], blocked: string[] = []): NavItem[] {
  return blocked.length ? items.filter((i) => !blockedBy(i.href, blocked)) : items;
}

/**
 * Admin navigation (2026-11 redesign, docs/plans/ADMIN_REDESIGN_PLAN.md).
 * One place per job: every admin task has exactly one home, other screens
 * only link to it. Sidebar places are grouped (People / Communicate / Teach /
 * Settings) so ten places still scan as four chunks; each place shows its
 * other pages as tabs (ADMIN_SECTIONS). Old addresses keep working: hidden
 * tabs still mark a page as belonging to a place, and moved pages redirect.
 */
export type AdminSection = {
  key: string;
  label: string;
  icon: string;
  href: string;
  /** Sidebar group header. */
  group?: string;
  /** `hidden` tabs only mark a page as belonging here (not shown as a tab). */
  tabs: { href: string; label: string; hidden?: boolean; /** Super Admin only: a View Admin is sent away from it, so the tab is left out for them. */ superOnly?: boolean }[];
};

export const ADMIN_SECTIONS: AdminSection[] = [
  { key: "home", label: "Home", icon: "home", href: "/admin", tabs: [] },
  {
    key: "students",
    label: "Students",
    icon: "clipboardList",
    href: "/admin/students",
    group: "Students",
    tabs: [
      { href: "/admin/students", label: "All students" },
      { href: "/admin/access", label: "Access for many" },
      { href: "/admin/students/logins", label: "Logins" },
    ],
  },
  {
    key: "cohorts",
    label: "Cohorts",
    icon: "users",
    href: "/admin/cohorts",
    group: "Students",
    tabs: [{ href: "/admin/cohorts", label: "Cohorts", hidden: true }],
  },
  {
    key: "activity",
    label: "Activity",
    icon: "activity",
    href: "/admin/activity",
    group: "Students",
    tabs: [
      { href: "/admin/activity", label: "Live & students" },
      { href: "/admin/pulse", label: "Who needs a nudge" },
      { href: "/admin/learning", label: "Learning insights" },
      { href: "/admin/lab", label: "Lab work" },
      { href: "/admin/checkins", label: "Wellbeing (anonymous)" },
    ],
  },
  {
    key: "pipeline",
    label: "Pipeline",
    icon: "radar",
    href: "/admin/people",
    group: "Students",
    tabs: [
      { href: "/admin/people", label: "Pipeline" },
      { href: "/admin/enquiries", label: "Enquiry forms" },
      { href: "/admin/requests", label: "Where people stop" },
    ],
  },
  {
    // Schedule, QR attendance, leave and OPD cases (owner spec, 16 Nov 2026).
    key: "clinic",
    label: "Clinic",
    icon: "calendar",
    href: "/admin/clinic",
    group: "Clinic and OPD",
    tabs: [
      // One OPD area (owner, 20 Dec 2026): its seven steps live on the OPD pages themselves.
      { href: "/admin/clinic", label: "Today" },
      { href: "/admin/clinic/timetable", label: "Sessions" },
      { href: "/admin/clinic/attendance", label: "Attendance" },
      { href: "/admin/clinic/leave", label: "Leave" },
      { href: "/admin/clinic/online", label: "Online" },
      { href: "/admin/clinic/opd-board", label: "OPD" },
      { href: "/admin/clinic/trackers", label: "Progress" },
      { href: "/admin/clinic/allowances", label: "Leaves allowed", hidden: true },
      { href: "/admin/clinic/opd", label: "OPD cases", hidden: true },
      { href: "/admin/clinic/schedule", label: "OPD schedule", hidden: true },
      { href: "/admin/clinic/teams", label: "OPD teams", hidden: true },
    ],
  },
  {
    // Top-bar Inbox (DI §C-6): everything waiting on a reply. On phones it is
    // in More (the bottom bar keeps 4 tabs + More so labels stay readable at 360px).
    key: "inbox",
    label: "Inbox",
    icon: "inbox",
    href: "/admin/inbox",
    group: "Today",
    tabs: [{ href: "/admin/inbox", label: "Inbox", hidden: true }],
  },
  {
    key: "mail",
    label: "Messages",
    icon: "mail",
    href: "/admin/emails",
    group: "Today",
    // Messages has its own folder rail (Inbox / Compose / Notifications / Sent / Failed).
    tabs: [{ href: "/admin/emails", label: "Messages", hidden: true }],
  },
  { key: "forms", label: "Forms", icon: "clipboardCheck", href: "/admin/forms", group: "Teaching", tabs: [{ href: "/admin/forms", label: "Forms", hidden: true }] },
  {
    key: "content",
    label: "Content",
    icon: "bookOpen",
    href: "/admin/courses",
    group: "Teaching",
    tabs: [
      { href: "/admin/courses", label: "Courses & lectures" },
      { href: "/admin/flags", label: "What's live" },
      { href: "/admin/psychopharm-review", label: "Medicines" },
      { href: "/admin/ai-cases", label: "AI cases" },
      { href: "/admin/psychopharm", label: "Medicine editor", hidden: true },

      // Not an admin job day to day: reachable from What's live → Rounds.
      { href: "/admin/cards", label: "Rounds cards", hidden: true },
      { href: "/admin/idioms", label: "Idioms", hidden: true },
      { href: "/admin/corpus", label: "Corpus", hidden: true },
      { href: "/admin/modules", label: "Modules", hidden: true },
    ],
  },
  {
    key: "review",
    label: "Review",
    icon: "inbox",
    href: "/admin/triage",
    group: "Today",
    tabs: [
      { href: "/admin/triage", label: "Needs a look" },
      { href: "/admin/submissions", label: "Submissions" },
      { href: "/admin/doubts", label: "Doubts & concerns" },
      { href: "/admin/appointments", label: "Call bookings" },
      { href: "/admin/supervision", label: "Sign-offs" },
      { href: "/admin/sim-review", label: "Practice sessions", hidden: true },
      { href: "/admin/wall-reports", label: "Wall reports", hidden: true },
      { href: "/admin/calibration", label: "Calibration", hidden: true },
    ],
  },
  {
    key: "credentials",
    label: "Certificates",
    icon: "award",
    href: "/admin/credentials/studio",
    group: "Certificates",
    tabs: [
      { href: "/admin/credentials/studio", label: "Issue" },
      { href: "/admin/credentials/issued", label: "Issued" },
      { href: "/admin/credentials/types", label: "Types" },
      { href: "/admin/credentials/settings", label: "Settings" },
      // Old addresses: they redirect into the tabs above.
      { href: "/admin/credentials", label: "Certificates", hidden: true },
      { href: "/admin/achievements", label: "Types", hidden: true },
    ],
  },
  {
    key: "system",
    label: "System",
    icon: "gauge",
    href: "/admin/infra",
    group: "Settings",
    tabs: [
      { href: "/admin/infra", label: "Usage & AI providers" },
      { href: "/admin/management", label: "Admins", superOnly: true },
      { href: "/admin/tools", label: "Support key" },
    ],
  },
];

/**
 * Flat list for the mobile drawer and the older sidebar: the same grouped
 * list as the new design (Today, Teaching, Students, Clinic and OPD,
 * Certificates, Settings, More), so both designs agree.
 */
export const ADMIN_ITEMS: NavItem[] = adminV2SidebarItems(ADMIN_SECTIONS);

/** Which admin section a path belongs to (longest matching tab wins). */
export function adminSectionFor(pathname: string): AdminSection | null {
  if (pathname === "/admin") return ADMIN_SECTIONS[0];
  let best: { s: AdminSection; len: number } | null = null;
  for (const s of ADMIN_SECTIONS) {
    for (const tab of s.tabs) {
      if (pathname === tab.href || pathname.startsWith(tab.href + "/")) {
        if (!best || tab.href.length > best.len) best = { s, len: tab.href.length };
      }
    }
  }
  return best?.s ?? null;
}

/** Sidebar items for admin: one per section; active across all its tabs. */
export const ADMIN_SIDEBAR: NavItem[] = ADMIN_ITEMS;

/** Study-side places that only appear once Study is unlocked (no links to locked screens). */
const STUDY_ONLY = ["/study", "/games", "/prep", "/progress"];

export function withStudy(items: NavItem[], showStudy: boolean): NavItem[] {
  return showStudy ? items : items.filter((i) => !STUDY_ONLY.includes(i.href));
}
