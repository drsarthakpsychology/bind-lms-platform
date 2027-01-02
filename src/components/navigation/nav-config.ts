import { blockedBy } from "@/lib/access/features";
import type { NavItem } from "@/components/navigation/nav-items";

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
  { href: "/assignments", label: "Tasks", icon: "clipboardCheck" },
  // Medicines sits next to Exam Prep (both are "look it up and revise").
  { href: "/practice/medicines", label: "Medicines", icon: "pill" },
  // Psychology Entrance & Competitive Exam Preparation: short label here; the page title carries the full name.
  { href: "/practise", label: "Practise", icon: "gamepad" },
  { href: "/prep", label: "Exam practice", icon: "target" },
  { href: "/progress", label: "My progress", icon: "chart", section: "More" },
  { href: "/doubts", label: "Doubts", icon: "doubt", section: "More" },
  { href: "/achievements", label: "Achievements", short: "Badges", icon: "award", section: "More" },
  { href: "/leaderboard", label: "Leaderboard", short: "Ranks", icon: "trophy", section: "More" },
  { href: "/reflect", label: "Journal", icon: "notebook", section: "More", flag: "journal" },
  // Not menu places of their own (owner-approved menu, Nov 2026): My journey
  // opens from Progress (navigation/sections.ts).
];

/**
 * Lectures-only accounts: lectures, their tasks, their doubts board and their journey.
 * (Full accounts get everything above.)
 */
export const LECTURE_ONLY_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", exact: true },
  { href: "/courses", label: "Lectures", icon: "play" },
  { href: "/assignments", label: "Tasks", icon: "clipboardCheck" },
  { href: "/doubts", label: "Doubts", icon: "doubt" },
  { href: "/progress", label: "My progress", icon: "chart" },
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

/** Study-side places that only appear once Study is unlocked (no links to locked screens). */
const STUDY_ONLY = ["/study", "/practise", "/prep"];

export function withStudy(items: NavItem[], showStudy: boolean): NavItem[] {
  return showStudy ? items : items.filter((i) => !STUDY_ONLY.includes(i.href));
}
