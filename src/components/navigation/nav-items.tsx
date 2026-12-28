"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Home, Play, LayoutDashboard, Users, BookOpen, Inbox, Mail, Wrench, Pill, Stethoscope, Mic, NotebookPen, Gauge, HeartPulse, ClipboardCheck, ClipboardList, Radar, IdCard, Languages, ToggleLeft, Target, Layers, Flag, ShieldCheck, FileCheck, ListFilter, Activity, Copyright, Sparkles, Sun, Gamepad2, Trophy, Route, MessageCircleQuestion, KeyRound, Award, Medal, BarChart3, Bell, Settings, UserRound, Menu, CalendarDays,
  PhoneCall, CalendarX2, ScanLine, FileUp, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { activeNavHref, navCountId } from "./sections";
import { shownPlace, usePendingNav } from "./nav-progress";

/**
 * Icon name → component map. Icon components are functions, so they can't be
 * serialized across the Server→Client boundary as props. Instead the config
 * carries a plain string name, and the component is looked up here: inside
 * the client module graph, where functions are allowed.
 */
export const NAV_ICONS: Record<string, LucideIcon> = {
  home: Home,
  gamepad: Gamepad2,
  play: Play,
  layoutDashboard: LayoutDashboard,
  users: Users,
  bookOpen: BookOpen,
  inbox: Inbox,
  mail: Mail,
  wrench: Wrench,
  pill: Pill,
  stethoscope: Stethoscope,
  mic: Mic,
  notebook: NotebookPen,
  gauge: Gauge,
  heartPulse: HeartPulse,
  clipboardCheck: ClipboardCheck,
  flag: Flag,
  toggle: ToggleLeft,
  target: Target,
  layers: Layers,
  shieldCheck: ShieldCheck,
  copyright: Copyright,
  radar: Radar,
  clipboardList: ClipboardList,
  idCard: IdCard,
  languages: Languages,
  fileCheck: FileCheck,
  sparkles: Sparkles,
  sun: Sun,
  listFilter: ListFilter,
  activity: Activity,
  trophy: Trophy,
  route: Route,
  doubt: MessageCircleQuestion,
  key: KeyRound,
  award: Award,
  medal: Medal,
  chart: BarChart3,
  bell: Bell,
  settings: Settings,
  user: UserRound,
  more: Menu,
  phone: PhoneCall,
  calendar: CalendarDays,
  calendarOff: CalendarX2,
  scan: ScanLine,
  fileUp: FileUp,
};

export type NavItem = {
  href: string;
  label: string;
  /** Key into NAV_ICONS (serializable string, not a function). */
  icon: keyof typeof NAV_ICONS | string;
  exact?: boolean;
  /** Optional section label: rendered as a group header the first time it appears. */
  section?: string;
  /** Extra path prefixes that also make this item active (admin sections). */
  match?: string[];
  /** Shorter label for the slim icon rail, where long words would split. */
  short?: string;
  /** Feature switch that must be on ("unlocked") for this item to show. */
  flag?: string;
};

/**
 * Renders nav items with active-state detection. Receives already-authorized
 * items: role/security decisions live in the server layout, not here.
 * A `section` on an item renders an eyebrow group header above the first item
 * of that group, chunking long nav lists into scannable sections.
 */
export function NavItems({
  items,
  onNavigate,
  className,
  quiet = false,
  counts,
}: {
  /** What waits behind a place, by its address. Its words carry the id `nav-count` plus the address, read out with the name. */
  counts?: Record<string, React.ReactNode>;
  items: NavItem[];
  onNavigate?: () => void;
  className?: string;
  /** New design (ui_v2): no borders or shadows; the current place gets a soft fill. */
  quiet?: boolean;
}) {
  const pathname = usePathname() ?? "";
  const from = useSearchParams()?.get("from");
  // One item lights up: the section that owns this page (navigation/sections.ts).
  const activeHref = activeNavHref(items, pathname, from);
  // The pressed item lights up at once, while its page is still loading.
  const pending = usePendingNav();
  const shown = shownPlace(pathname, from, pending);
  const litHref = pending ? activeNavHref(items, shown.path, shown.from) : activeHref;

  // An item opens a section when it carries a `section` different from the
  // item before it. Pure, so the render stays deterministic.
  const rows = items.map((item, i) => ({
    item,
    showHeader: item.section !== undefined && item.section !== items[i - 1]?.section,
  }));

  return (
    <nav aria-label="Primary" className={cn("flex flex-col gap-1", className)}>
      {rows.map(({ item, showHeader }) => {
        const current = item.href === activeHref;
        const active = item.href === litHref;
        const Icon = NAV_ICONS[item.icon] ?? LayoutDashboard;
        return (
          <React.Fragment key={item.href}>
            {showHeader ? (
              <p className={cn("nav-section mt-4 mb-1 px-3", quiet ? "type-caption text-muted-foreground" : "text-eyebrow text-muted-foreground")}>
                {item.section}
              </p>
            ) : null}
            <Link
              href={item.href}
              onClick={onNavigate}
              aria-current={current ? "page" : undefined}
              data-lit={active ? "" : undefined}
              // The name stays readable to screen readers in every sidebar size.
              aria-label={item.label}
              aria-describedby={counts?.[item.href] ? navCountId(item.href) : undefined}
              title={item.label}
              className={cn(
                "nav-link group/nav relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl border-2 px-3 py-2 text-sm font-bold transition-[color,background-color,box-shadow,transform,translate,scale] duration-fast ease-snappy",
                quiet
                  ? active
                    ? "border-transparent bg-[var(--ds-tint)] text-foreground [&_.nav-icon]:text-link"
                    : "border-transparent font-semibold text-foreground/75 hover:bg-[var(--ds-tint)] hover:text-foreground active:translate-y-px"
                  : active
                    ? "border-foreground bg-brand text-brand-foreground hard-shadow-xs"
                    : "border-transparent text-foreground/80 hover:border-foreground hover:bg-card hover:text-foreground hover:hard-shadow-xs active:translate-y-px active:shadow-none"
              )}
            >
              <Icon
                className={cn("nav-icon size-5 shrink-0 transition-transform duration-fast ease-snappy", !quiet && "motion-safe:group-hover/nav:-rotate-6 motion-safe:group-hover/nav:scale-110")}
                aria-hidden
              />
              {/* The slim rail shows the short word (globals.css, by sidebar width). */}
              <span aria-hidden className={cn("nav-label min-w-0 truncate", item.short && "nav-long")}>
                {item.label}
              </span>
              {item.short ? (
                <span aria-hidden className="nav-label nav-short min-w-0">
                  {item.short}
                </span>
              ) : null}
              {counts?.[item.href]}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
