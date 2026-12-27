"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Activity, Bell, BookOpen, Home, Mail, Menu, Pill, Play, Stethoscope, Target, Users, MessageCircleQuestion, type LucideIcon } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { blockedBy } from "@/lib/access/features";
import { isImmersiveSessionPath } from "./sidebar-gate";
import { openNavDrawer } from "./sidebar-state";
import { activeNavHref, isRunPath } from "./sections";
import { NAV_ICONS } from "./nav-items";
import { ADMIN_V2_TABS, v2Tabs } from "./v2-config";
import { BLOCKS_ADMIN_TABS, blocksStudentItems } from "./blocks-config";
import { withLecturesHref } from "./nav-config";
import { shownPlace, usePendingNav } from "./nav-progress";

interface Tab {
  href: string;
  label: string;
  icon: LucideIcon;
  /** Match exactly (a hub route like /admin) rather than prefix-matching children. */
  exact?: boolean;
  /** Other path prefixes that belong to this tab. */
  match?: string[];
}

/**
 * Students, Study unlocked: the four most used places of the approved menu.
 * Everything else (Medicines, Practice, Games, Progress...) is one tap away in More.
 */
export const STUDENT_TABS: Tab[] = [
  { href: "/dashboard", label: "Home", icon: Home, exact: true },
  { href: "/study", label: "Study", icon: BookOpen },
  { href: "/courses", label: "Lectures", icon: Play },
  { href: "/practise", label: "Practise", icon: Target, match: ["/practice", "/games", "/prep", "/revise"] },
];

/** Students before Study opens: no links to locked screens. */
export const STUDENT_TABS_NO_STUDY: Tab[] = [
  { href: "/dashboard", label: "Home", icon: Home, exact: true },
  { href: "/courses", label: "Lectures", icon: Play },
  { href: "/practice/medicines", label: "Medicines", icon: Pill },
  { href: "/practise", label: "Practise", icon: Stethoscope, match: ["/practice", "/games", "/prep", "/revise"] },
];

/** Admin: the 4 highest-frequency destinations; everything else is in More. */
export const ADMIN_TABS: Tab[] = [
  { href: "/admin", label: "Home", icon: Home, exact: true },
  // Phone tabs follow the 2026-11 admin menu: Students, Activity, Messages, and More for the rest.
  { href: "/admin/students", label: "Students", icon: Users, match: ["/admin/access", "/admin/cohorts"] },
  { href: "/admin/activity", label: "Activity", icon: Activity, match: ["/admin/pulse", "/admin/learning", "/admin/lab"] },
  { href: "/admin/emails", label: "Messages", icon: Mail },
];

/** Lecture roster: lectures, practice and alerts. */
export const LECTURE_ONLY_TABS: Tab[] = [
  { href: "/dashboard", label: "Home", icon: Home, exact: true },
  { href: "/courses", label: "Lectures", icon: Play },
  { href: "/doubts", label: "Doubts", icon: MessageCircleQuestion },
  { href: "/notifications", label: "Alerts", icon: Bell },
];

/**
 * Phone bottom navigation (<768px; tablets get the icon rail instead)
 * (Android/Instagram/YouTube pattern): icon over a
 * short label, the active tab gets a lime pill behind its icon, and the last
 * slot is always "More": the drawer with everything else and your account.
 * Hidden on lesson/material pages and in the patient session.
 */
/**
 * Hubs that show no progress or personal numbers (they render from the
 * account's places alone) are fetched whole ahead of the tap, so they open
 * with no skeleton. Home, Learn (its Continue tile) and the lists keep the
 * default (their loading shape first): a page kept ahead could show an old
 * number, and costs a whole page of reads for a tab nobody pressed.
 */
export const FULL_PREFETCH: ReadonlySet<string> = new Set(["/practise", "/me", "/admin/more"]);

export function tabPrefetch(href: string): true | undefined {
  return FULL_PREFETCH.has(href) ? true : undefined;
}

/** The spring the pill used to ride (stiffness 420, damping 34), as a CSS curve: --ds-ease-spring. */
const PILL_MS = 320;
const PILL_EASE_FALLBACK = "cubic-bezier(0.22, 1, 0.36, 1)";

/**
 * The lit pill slides from the old tab to the new one. Each tab draws its
 * own pill (so it sits exactly in place, with or without JavaScript); when the
 * lit tab changes, the new pill is measured once and played from where the
 * old one was, with transform only (no animation library in the shell).
 * Reduce Motion: it simply appears on the new tab.
 */
function usePillGlide(row: React.RefObject<HTMLDivElement | null>, lit: string | undefined, reduce: boolean | null) {
  // Where the lit pill was, measured from the tab row's left edge (not the
  // window), so moving the whole bar does not count as a slide.
  const last = React.useRef<{ href: string; left: number } | null>(null);
  // A resize or rotation changes every tab's width: the saved place is stale.
  React.useEffect(() => {
    const forget = () => {
      last.current = null;
    };
    window.addEventListener("resize", forget);
    window.addEventListener("orientationchange", forget);
    return () => {
      window.removeEventListener("resize", forget);
      window.removeEventListener("orientationchange", forget);
    };
  }, []);
  React.useLayoutEffect(() => {
    const el = row.current;
    const pill = el && lit ? el.querySelector<HTMLElement>(`[data-tab-pill=${JSON.stringify(lit)}]`) : null;
    if (!el || !pill) {
      // The bar is hidden (a run, a lecture) or nothing is lit: start fresh next time.
      last.current = null;
      return;
    }
    const left = pill.getBoundingClientRect().left - el.getBoundingClientRect().left;
    const prev = last.current;
    last.current = { href: lit!, left };
    if (!prev || prev.href === lit || reduce || typeof pill.animate !== "function") return;
    const dx = prev.left - left;
    if (Math.abs(dx) < 1) return;
    const spring = getComputedStyle(document.documentElement).getPropertyValue("--ds-ease-spring").trim();
    try {
      pill.animate([{ transform: `translateX(${dx.toFixed(1)}px)` }, { transform: "translateX(0)" }], { duration: PILL_MS, easing: spring || PILL_EASE_FALLBACK });
    } catch {
      // An older browser that cannot read linear(): the plain curve.
      pill.animate([{ transform: `translateX(${dx.toFixed(1)}px)` }, { transform: "translateX(0)" }], { duration: PILL_MS, easing: PILL_EASE_FALLBACK });
    }
  }, [row, lit, reduce]);
}

export function BottomTabBar({
  mode = "student",
  scope = "full",
  showStudy = false,
  blocked = [],
  v2 = false,
  blocks = false,
  clinic = true,
  lecturesHref,
}: {
  /** The Blocks look: Today, Learn, Practise, Clinic, Me (admin: Today, Students, Clinic, Teaching, More). */
  blocks?: boolean;
  /** Blocks: false when the student's every batch has ended. */
  clinic?: boolean;
  /** Where Lectures opens (the one course a student has), from the shell. */
  lecturesHref?: string;
  /** New design (ui_v2): five tabs (Home, Learn, Practise, Library, Me), no More drawer. */
  v2?: boolean;
  mode?: "student" | "admin";
  scope?: "full" | "lectures_only";
  showStudy?: boolean;
  blocked?: string[];
}) {
  const pathname = usePathname() ?? "";
  const from = useSearchParams()?.get("from");
  const reduce = useReducedMotion();
  const pending = usePendingNav();
  const base =
    mode === "admin" ? ADMIN_TABS : scope === "lectures_only" ? LECTURE_ONLY_TABS : showStudy ? STUDENT_TABS : STUDENT_TABS_NO_STUDY;
  const v2Student = v2 && mode === "student";
  // Admin, new design: the same five-tab bar as students; More opens the More screen (no drawer).
  const v2Admin = v2 && mode === "admin";
  const v2Bar = v2Student || v2Admin;
  const tabs: Tab[] = withLecturesHref(v2Student
    ? (blocks ? blocksStudentItems({ scope, showStudy, blocked, clinic }) : v2Tabs({ scope, showStudy, blocked })).map((t) => ({ href: t.href, label: t.label, icon: NAV_ICONS[t.icon] ?? Home, exact: t.exact, match: t.match }))
    : v2Admin
      ? (blocks ? BLOCKS_ADMIN_TABS : ADMIN_V2_TABS).map((t) => ({ href: t.href, label: t.label, icon: NAV_ICONS[t.icon] ?? Home, exact: t.exact, match: t.match }))
      : mode === "admin"
      ? base
      : base.filter((t) => !blockedBy(t.href, blocked)), mode === "admin" ? undefined : lecturesHref);

  // During a run (answering, reading one text, playing) the page's own Back
  // row is the only navigation (navigation/sections.ts).
  const row = React.useRef<HTMLDivElement>(null);
  const focusedPath = isImmersiveSessionPath(pathname) || /^\/courses\/[^/]+\/(?:lessons|materials)\//.test(pathname) || (mode === "student" && isRunPath(pathname));
  const activeHref = activeNavHref(tabs, pathname, from);
  // The tapped tab lights up at once, while its page is still loading.
  const shown = shownPlace(pathname, from, pending);
  const litHref = pending ? activeNavHref(tabs, shown.path, shown.from) : activeHref;
  usePillGlide(row, focusedPath ? undefined : (litHref ?? undefined), reduce);
  if (focusedPath) return null;

  const cell =
    "group/tab flex min-h-16 min-w-0 flex-1 flex-col items-center justify-center gap-1 px-0.5 pt-2 pb-1.5 text-xs font-bold leading-none outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/60";
  const pill =
    "relative flex h-8 w-14 items-center justify-center rounded-full border-2 transition-transform duration-fast ease-snappy group-active/tab:scale-90";

  return (
    <nav
      className={cn("bottom-tabs fixed inset-x-0 bottom-0 z-40 bg-card md:hidden", v2Bar ? "border-t border-[var(--ds-hairline)]" : "border-t-2 border-foreground")}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Primary tabs"
    >
      <div ref={row} className="mx-auto flex max-w-xl items-stretch">
        {tabs.map((t) => {
          const Icon = t.icon;
          const current = t.href === activeHref;
          const active = t.href === litHref;
          return (
            <Link
              key={t.href}
              href={t.href}
              prefetch={tabPrefetch(t.href)}
              aria-current={current ? "page" : undefined}
              data-lit={active ? "" : undefined}
              className={cn(cell, active ? "text-foreground" : "text-muted-foreground")}
            >
              <span className={cn(pill, active && !v2Bar ? "border-foreground" : "border-transparent")}>
                {active && <span data-tab-pill={t.href} aria-hidden className={cn("absolute inset-0 rounded-full", v2Bar ? "bg-brand" : "bg-primary")} />}
                <Icon className={cn("relative z-10 size-5", active && (v2Bar ? "text-brand-foreground" : "text-primary-foreground"))} aria-hidden />
              </span>
              <span className="max-w-full whitespace-nowrap">{t.label}</span>
            </Link>
          );
        })}
        {v2Bar ? null : (
        <button type="button" onClick={openNavDrawer} className={cn(cell, "text-muted-foreground")}>
          <span className={cn(pill, "border-transparent")}>
            <Menu className="relative z-10 size-5" aria-hidden />
          </span>
          <span className="whitespace-nowrap">More</span>
        </button>
        )}
      </div>
    </nav>
  );
}
