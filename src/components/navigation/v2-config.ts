import { blockedBy } from "@/lib/access/features";
import type { NavItem } from "@/components/navigation/nav-items";
import { PLACES } from "@/lib/practise/places";

/**
 * Navigation for the new design (ui_v2). Five places: Home, Learn, Practise,
 * Library, Me. Learn, Practise and Me are hub screens: short grouped row lists
 * that link to the pages that already exist, so every old address keeps
 * working. Pure data (no React), shared by the phone tabs, the desktop
 * sidebar and the hub screens, so they always agree.
 */

export type HubRow = {
  href: string;
  label: string;
  /** Key into NAV_ICONS. */
  icon: string;
  /** Feature switch that must be "unlocked". */
  flag?: string;
  /** Needs Study (the course) unlocked. */
  study?: boolean;
  /** Not for lecture-only accounts. */
  full?: boolean;
  external?: boolean;
};
export type HubGroup = { title: string; rows: HubRow[] };

export const LEARN_GROUPS: HubGroup[] = [
  {
    title: "Classes",
    rows: [
      { href: "/courses", label: "Lectures", icon: "play" },
      { href: "/assignments", label: "Tasks", icon: "clipboardCheck" },
    ],
  },
  {
    title: "Read",
    rows: [
      { href: "/study", label: "Study", icon: "bookOpen", study: true, full: true },
      { href: "/study/notes", label: "Quick Notes", icon: "notebook", study: true, full: true },
      { href: "/games/lab", label: "Lab", icon: "layers", flag: "lab", study: true, full: true },
    ],
  },
];

/** Practise: the five games, Revise today and Exam practice (src/lib/practise/places.ts), one row each. */
export const PRACTISE_GROUPS: HubGroup[] = [{ title: "Practise", rows: PLACES.map((p) => ({ href: p.href, label: p.title, icon: p.icon, study: true, full: true })) }];

export const ME_GROUPS: HubGroup[] = [
  {
    title: "Clinic",
    rows: [
      { href: "/clinic", label: "Clinic", icon: "stethoscope", full: true },
      { href: "/attendance/scan", label: "Scan attendance", icon: "scan", full: true },
    ],
  },
  {
    title: "Your work",
    rows: [
      { href: "/progress", label: "My progress", icon: "chart" },
      { href: "/achievements", label: "Certificates", icon: "award" },
      { href: "/achievements#badges", label: "Badges", icon: "medal" },
      { href: "/me/requests", label: "Letters and certificates", icon: "clipboardList" },
      { href: "/leaderboard", label: "Leaderboard", icon: "trophy", full: true },
      { href: "/reflect", label: "Journal", icon: "notebook", flag: "journal", full: true },
    ],
  },
  { title: "Look after yourself", rows: [{ href: "/me/care", label: "Calm and self-checks", icon: "heartPulse" }] },
  {
    title: "Help",
    rows: [
      { href: "/calls", label: "Help", icon: "phone" },
      { href: "/doubts", label: "Doubts", icon: "doubt" },
      { href: "/notifications", label: "Notifications", icon: "bell" },
      { href: "/settings", label: "Settings", icon: "settings", full: true },
    ],
  },
];

export type Access = { scope?: "full" | "lectures_only"; showStudy?: boolean; blocked?: string[]; flags?: Record<string, string> };

/** The rows this account may open: switches, Study, scope and per-student blocks. */
export function visibleRows(rows: HubRow[], { scope = "full", showStudy = false, blocked = [], flags = {} }: Access): HubRow[] {
  return rows.filter(
    (r) =>
      (!r.flag || flags[r.flag] === "unlocked") &&
      (!r.study || showStudy) &&
      (!r.full || scope !== "lectures_only") &&
      !blockedBy(r.href, blocked),
  );
}

/** Groups with their visible rows; empty groups dropped. */
export function visibleGroups(groups: HubGroup[], access: Access): HubGroup[] {
  return groups.map((g) => ({ ...g, rows: visibleRows(g.rows, access) })).filter((g) => g.rows.length);
}

/** Paths each of the five places owns (for the active tab and sidebar item). */
export const LEARN_MATCH = ["/learn", "/courses", "/assignments", "/study", "/games/lab"];
export const PRACTISE_MATCH = ["/practise", "/practice", "/games", "/prep", "/revise"];
export const LIBRARY_MATCH = ["/practice/medicines", "/tools/psychopharm"];
export const ME_MATCH = [
  "/me",
  "/clinic",
  "/schedule",
  "/attendance",
  "/leave",
  "/opd",
  "/progress",
  "/study/map",
  "/achievements",
  "/leaderboard",
  "/reflect",
  "/doubts",
  "/notifications",
  "/settings",
];

/** The five phone tabs (full accounts). */
export const V2_TABS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", exact: true },
  { href: "/learn", label: "Learn", icon: "bookOpen", match: LEARN_MATCH },
  { href: "/practise", label: "Practise", icon: "gamepad", match: PRACTISE_MATCH },
  { href: "/practice/medicines", label: "Library", icon: "pill", match: LIBRARY_MATCH },
  { href: "/me", label: "Me", icon: "user", match: ME_MATCH },
];

/** Lecture-only accounts: Home, Lectures (with My tasks), Doubts, Me. */
export const V2_LECTURE_TABS: NavItem[] = [
  { href: "/dashboard", label: "Home", icon: "home", exact: true },
  { href: "/courses", label: "Lectures", icon: "play", match: ["/courses", "/assignments"] },
  { href: "/doubts", label: "Doubts", icon: "doubt" },
  { href: "/me", label: "Me", icon: "user", match: ME_MATCH.filter((p) => p !== "/doubts") },
];

/** Phone tabs for this account. Library steps aside when medicines are switched off. */
export function v2Tabs(access: Access): NavItem[] {
  if (access.scope === "lectures_only") return V2_LECTURE_TABS.filter((t) => !blockedBy(t.href, access.blocked ?? []));
  return V2_TABS.filter((t) => !blockedBy(t.href, access.blocked ?? []));
}

/**
 * Desktop sidebar: Home, then the same five groups with their screens under
 * each heading, so a wide screen never needs the hub pages.
 */
export function v2SidebarItems(access: Access): NavItem[] {
  if (access.scope === "lectures_only") {
    return [
      { href: "/dashboard", label: "Home", icon: "home", exact: true },
      { href: "/courses", label: "Lectures", icon: "play" },
      { href: "/assignments", label: "Tasks", icon: "clipboardCheck" },
      { href: "/doubts", label: "Doubts", icon: "doubt" },
      ...visibleRows(ME_GROUPS.flatMap((g) => g.rows).filter((r) => r.href !== "/doubts"), access).map((r) => ({ href: r.href, label: r.label, icon: r.icon, section: "Me" })),
    ];
  }
  const flat = (groups: HubGroup[], section: string): NavItem[] =>
    visibleGroups(groups, access).flatMap((g) => g.rows.map((r) => ({ href: r.href, label: r.label, icon: r.icon, section })));
  const library: NavItem[] = blockedBy("/practice/medicines", access.blocked ?? []) ? [] : [{ href: "/practice/medicines", label: "Medicines", icon: "pill", section: "Library", match: ["/tools/psychopharm"] }];
  return [
    { href: "/dashboard", label: "Home", icon: "home", exact: true },
    ...flat(LEARN_GROUPS, "Learn"),
    ...flat(PRACTISE_GROUPS, "Practise"),
    ...library,
    ...flat(ME_GROUPS, "Me").filter((i) => i.href !== "/notifications"),
  ];
}
