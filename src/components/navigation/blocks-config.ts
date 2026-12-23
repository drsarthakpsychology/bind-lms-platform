import { blockedBy } from "@/lib/access/features";
import type { NavItem } from "@/components/navigation/nav-items";
import { ADMIN_MENU_ROWS, type AdminMenuRow } from "@/components/navigation/admin-menu";
import { LEARN_MATCH, LIBRARY_MATCH, ME_GROUPS, ME_MATCH, PRACTISE_MATCH, visibleGroups, type Access, type HubGroup, type HubRow } from "@/components/navigation/v2-config";

/**
 * The places of the Blocks look (look_blocks, lib/ui/look.ts), the same on the
 * phone bar, the desktop sidebar and the phone app.
 *   Students: Today, Learn, Practise, Clinic, Me.
 *   Admins:   Today, Students, Clinic, Teaching, Messages, Admissions, Settings
 *             (phone bar: Today, Students, Clinic, Teaching, More).
 * Old addresses all keep working; they only light a different place. Pure data.
 */

/* ---------------------------------------------------------------- */
/* Students                                                          */
/* ---------------------------------------------------------------- */

/** `clinic`: false for a student whose every batch has ended (nothing left to come to). */
export type StudentAccess = Access & { clinic?: boolean };

const CLINIC_MATCH = ["/clinic", "/schedule", "/attendance", "/leave", "/opd", "/team"];
const HISTORY: HubRow[] = [
  { href: "/schedule", label: "Schedule", icon: "calendar", full: true },
  { href: "/attendance", label: "My attendance", icon: "clipboardCheck", full: true },
];

const TODAY: NavItem = { href: "/dashboard", label: "Today", icon: "home", exact: true };
const LEARN: NavItem = { href: "/learn", label: "Learn", icon: "bookOpen", match: [...LEARN_MATCH, ...LIBRARY_MATCH] };
const PRACTISE: NavItem = { href: "/practise", label: "Practise", icon: "stethoscope", match: PRACTISE_MATCH };
const CLINIC: NavItem = { href: "/clinic", label: "Clinic", icon: "calendar", match: CLINIC_MATCH };
const DOUBTS: NavItem = { href: "/doubts", label: "Doubts", icon: "doubt" };
const LECTURES: NavItem = { href: "/courses", label: "Lectures", icon: "play", match: ["/assignments"] };
const meItem = (without: string[]): NavItem => ({ href: "/me", label: "Me", icon: "user", match: ME_MATCH.filter((p) => !without.includes(p)) });

export const hasClinic = (a: StudentAccess): boolean => a.scope !== "lectures_only" && a.clinic !== false;

/** The student's places: phone bar and desktop sidebar alike. */
export function blocksStudentItems(access: StudentAccess): NavItem[] {
  const off = access.blocked ?? [];
  const items =
    access.scope === "lectures_only"
      ? [TODAY, LECTURES, DOUBTS, meItem(["/doubts"])]
      : hasClinic(access)
        ? [TODAY, LEARN, PRACTISE, CLINIC, meItem(CLINIC_MATCH)]
        : [TODAY, LEARN, PRACTISE, DOUBTS, meItem(["/doubts"])];
  return items.filter((i) => !blockedBy(i.href, off) && !(i === DOUBTS && blockedBy("/doubts", off)));
}

/** Learn's Medicines tile: first on the page, unless medicines are switched off for this student. */
export function medicinesOpen(access: Access): boolean {
  return access.scope !== "lectures_only" && !blockedBy("/practice/medicines", access.blocked ?? []);
}

/** Me: progress, certificates, help. Clinic has its own place; an ended batch keeps its clinic history here. */
export function blocksMeGroups(access: StudentAccess): HubGroup[] {
  const tabbed = new Set(blocksStudentItems(access).map((i) => i.href));
  const groups: HubGroup[] = ME_GROUPS.filter((g) => g.title !== "Clinic").map((g) => ({
    ...g,
    rows: g.rows
      // Certificates and badges are one page, so one row. Notifications is the bell at the top of every page.
      .filter((r) => r.href !== "/achievements#badges" && r.href !== "/notifications" && !tabbed.has(r.href))
      .map((r) => (r.href === "/achievements" ? { ...r, label: "Certificates and badges" } : r)),
  }));
  if (!hasClinic(access)) groups.splice(1, 0, { title: "Clinic history", rows: HISTORY });
  return visibleGroups(groups, access);
}

/** The Clinic place: one row per job. Scan is not here: it shows as a tile on a day with a class to scan. */
export const CLINIC_ROWS: (HubRow & { key: "days" | "cases" | "cant" | "team" | "attendance" })[] = [
  { key: "days", href: "/schedule", label: "Schedule", icon: "calendar" },
  { key: "cases", href: "/opd", label: "My cases", icon: "fileUp" },
  { key: "cant", href: "/leave", label: "I can't come", icon: "calendarOff" },
  { key: "team", href: "/team", label: "My team", icon: "users" },
  { key: "attendance", href: "/attendance", label: "My attendance", icon: "clipboardCheck" },
];

/** Where "I can't come" and "My team" open, for Today's tiles too: one address each. */
export const CANT_COME_HREF = "/leave";
export const MY_TEAM_HREF = "/team";

/* ---------------------------------------------------------------- */
/* Admin                                                             */
/* ---------------------------------------------------------------- */

/**
 * One tab of a place. `sub` pages sit in a second row under it. `inside` pages
 * are opened from the tab's own page (the OPD steps), so they light the tab and are not a second row for the same thing.
 */
export type PlaceTab = { href: string; sub?: string[]; inside?: string[]; /** Used now and then: under the three dots at the end of the row, so the row holds five at most. */ rare?: true };
export type AdminPlace = { key: string; label: string; icon: string; /** The slim menu cannot fit a long word. */ short?: string; tabs: PlaceTab[] };

/** The seven places. Labels come from ADMIN_MENU, which match the page titles. */
export const ADMIN_PLACES: AdminPlace[] = [
  { key: "today", label: "Today", icon: "home", tabs: [{ href: "/admin" }] },
  {
    key: "students",
    label: "Students",
    icon: "users",
    tabs: [
      { href: "/admin/students", inside: ["/admin/students/add"] },
      { href: "/admin/cohorts" },
      { href: "/admin/activity", sub: ["/admin/pulse", "/admin/learning", "/admin/checkins"] },
      { href: "/admin/credentials/studio", sub: ["/admin/credentials/issued", "/admin/credentials/requests", "/admin/credentials/types"], inside: ["/admin/credentials", "/admin/achievements"] },
      { href: "/admin/students/logins", rare: true },
      { href: "/admin/access", rare: true },
      { href: "/admin/remove", rare: true },
    ],
  },
  {
    key: "clinic",
    label: "Clinic",
    icon: "calendar",
    tabs: [
      { href: "/admin/clinic" },
      { href: "/admin/clinic/timetable", rare: true },
      { href: "/admin/clinic/attendance" },
      { href: "/admin/clinic/requests", inside: ["/admin/clinic/leave", "/admin/clinic/online"] },
      { href: "/admin/clinic/allowances", rare: true },
      { href: "/admin/clinic/opd-board", inside: ["/admin/clinic/opd-board/papers", "/admin/clinic/opd-day", "/admin/clinic/opd", "/admin/clinic/schedule", "/admin/clinic/teams", "/admin/clinic/travel"] },
      { href: "/admin/clinic/trackers", rare: true },
    ],
  },
  {
    key: "teaching",
    label: "Teaching",
    icon: "bookOpen",
    tabs: [
      { href: "/admin/courses", inside: ["/admin/calibration", "/admin/idioms", "/admin/corpus", "/admin/cards", "/admin/modules"] },
      { href: "/admin/submissions", sub: ["/admin/supervision", "/admin/triage", "/admin/sim-review"] },
      { href: "/admin/lab" },
      { href: "/admin/psychopharm-review", inside: ["/admin/psychopharm"] },
      { href: "/admin/ai-cases", rare: true },
    ],
  },
  { key: "messages", label: "Messages", icon: "mail", tabs: [{ href: "/admin/emails" }, { href: "/admin/doubts" }, { href: "/admin/inbox", inside: ["/admin/wall-reports"], rare: true }] },
  { key: "admissions", label: "Admissions", short: "Admit", icon: "radar", tabs: [{ href: "/admin/people" }, { href: "/admin/enquiries" }, { href: "/admin/forms" }, { href: "/admin/requests" }] },
  {
    key: "settings",
    label: "Settings",
    icon: "settings",
    tabs: [{ href: "/admin/flags" }, { href: "/admin/credentials/settings" }, { href: "/admin/infra" }, { href: "/admin/management" }, { href: "/admin/tools", rare: true }, { href: "/settings" }],
  },
];

// Marked pure so a student's page, which never asks for it, leaves the admin menu out.
const ROW = /* @__PURE__ */ new Map<string, AdminMenuRow>(/* @__PURE__ */ ADMIN_MENU_ROWS.map((r) => [r.href, r]));
const own = (t: PlaceTab): string[] => [t.href, ...(t.sub ?? []), ...(t.inside ?? [])];
const under = (path: string, p: string) => path === p || (p !== "/admin" && path.startsWith(`${p}/`));

const placeItem = (p: AdminPlace): NavItem => ({ href: p.tabs[0].href, label: p.label, ...(p.short ? { short: p.short } : {}), icon: p.icon, exact: p.key === "today", match: p.tabs.flatMap(own).slice(1) });

/** Desktop sidebar and tablet menu: the seven places. */
export const BLOCKS_ADMIN_ITEMS: NavItem[] = ADMIN_PLACES.map(placeItem);

const ON_BAR = ["today", "students", "clinic", "teaching"];
const IN_MORE = ADMIN_PLACES.filter((p) => !ON_BAR.includes(p.key));

/** Admin phone bar: four places and More (Messages, Admissions, Settings). */
export const BLOCKS_ADMIN_TABS: NavItem[] = [
  ...ADMIN_PLACES.filter((p) => ON_BAR.includes(p.key)).map(placeItem),
  { href: "/admin/more", label: "More", icon: "more", match: IN_MORE.flatMap((p) => p.tabs.flatMap(own)) },
];

const allowed = (href: string, viewOnly: boolean) => !(viewOnly && ROW.get(href)?.superOnly);

/** The More screen of the phone bar: only the places that are not on the bar, so nothing is listed twice. */
export function blocksMoreGroups(viewOnly: boolean): { title: string; rows: AdminMenuRow[] }[] {
  return IN_MORE.map((p) => ({ title: p.label, rows: p.tabs.flatMap((t) => [t.href, ...(t.sub ?? [])]).filter((h) => allowed(h, viewOnly)).map((h) => ROW.get(h)!) }));
}

export type TabLink = { href: string; label: string; current: boolean; rare?: boolean };

/** The tabs of the place this page belongs to, and the second row under the open tab (empty when there is only one page). */
export function adminPlaceTabs(pathname: string, viewOnly = false): { place: AdminPlace; tabs: TabLink[]; sub: TabLink[] } | null {
  let best: { place: AdminPlace; tab: PlaceTab; page: string } | null = null;
  for (const place of ADMIN_PLACES) for (const tab of place.tabs) for (const page of own(tab)) if (under(pathname, page) && (!best || page.length > best.page.length)) best = { place, tab, page };
  if (!best) return null;
  const { place, tab, page } = best;
  const link = (href: string, current: boolean): TabLink => ({ href, label: ROW.get(href)!.label, current });
  // A tab that holds several pages carries the name of the group, not of its first page.
  const tabs = place.tabs.filter((t) => allowed(t.href, viewOnly)).map((t) => ({ ...link(t.href, t === tab), label: TAB_LABEL[t.href] ?? ROW.get(t.href)!.label, rare: t.rare }));
  const sub = tab.sub ? [tab.href, ...tab.sub].filter((h) => allowed(h, viewOnly)).map((h) => link(h, h === page || (h === tab.href && !tab.sub!.includes(page)))) : [];
  return { place, tabs: tabs.length > 1 ? tabs : [], sub };
}

/** The certificates tab holds three pages, so it is named for all of them. */
const TAB_LABEL: Record<string, string> = { "/admin/credentials/studio": "Certificates" };
