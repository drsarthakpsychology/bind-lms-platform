import { blockedBy } from "@/lib/access/features";
import type { NavItem } from "@/components/navigation/nav-items";
import { LEARN_MATCH, LIBRARY_MATCH, ME_GROUPS, ME_MATCH, PRACTISE_MATCH, visibleGroups, type Access, type HubGroup, type HubRow } from "@/components/navigation/v2-config";

/**
 * The places of the Blocks look (look_blocks, lib/ui/look.ts), the same on the
 * phone bar, the desktop sidebar and the phone app. Students: Today, Learn,
 * Practise, Clinic, Me. The admin side has its own one list: admin-places.ts.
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
const PRACTISE: NavItem = { href: "/practise", label: "Practise", icon: "gamepad", match: PRACTISE_MATCH };
const CLINIC: NavItem = { href: "/clinic", label: "Clinic", icon: "stethoscope", match: CLINIC_MATCH };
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
export const CLINIC_ROWS: (HubRow & { key: "cases" | "cant" | "team" | "attendance" })[] = [
  { key: "cases", href: "/opd?view=papers", label: "My cases", icon: "fileUp" },
  { key: "cant", href: "/leave", label: "Leave", icon: "calendarOff" },
  { key: "team", href: "/team", label: "My team", icon: "users" },
  { key: "attendance", href: "/attendance", label: "My attendance", icon: "clipboardCheck" },
];

/** Where Leave and "My team" open, for Today's tiles too: one address each. */
export const CANT_COME_HREF = "/leave";
export const MY_TEAM_HREF = "/team";
/** My cases: straight to Send my cases, never to the days first. */
export const MY_CASES_HREF = "/opd?view=papers";
