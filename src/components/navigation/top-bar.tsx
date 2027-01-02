"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, CalendarDays, Menu, Search } from "lucide-react";

import { AccountMenu, Avatar } from "@/components/navigation/account-menu";
import { BackForward } from "@/components/navigation/back-forward";
import { toggleSidebar } from "@/components/navigation/sidebar-state";
import { isImmersiveSessionPath, isInnerStudentPath } from "@/components/navigation/sidebar-gate";
import { isFocusPath } from "@/components/navigation/sections";
import { cn } from "@/lib/utils";
import { TOP_BAR_COUNT, TOP_BAR_ICON_BTN } from "./icon-button";

function openSearch() {
  window.dispatchEvent(new CustomEvent("plms:open-search"));
}

const iconBtn = TOP_BAR_ICON_BTN;
/** The OPD days, past and coming. */
const OPD_CALENDAR_HREF = "/admin/clinic/opd-day";

/**
 * The masthead: the layout people already know from YouTube, Gmail and
 * Drive: ☰ + logo on the left, a big search box in the middle, the bell, the OPD calendar (admins) and
 * your avatar on the right. Sticky on tablets and laptops; on phones it
 * scrolls away so the page gets the room (and on lesson pages the page's own
 * back bar takes over). 56px tall, 64px on laptops tall enough to spare it.
 */
export function TopBar({
  homeHref,
  role,
  gateRole,
  email,
  showSettings,
  viewModeSwitch,
  viewModeMenu,
  isAdminView,
  unread = 0,
  v2 = false,
  v2Chrome = false,
}: {
  /** New design (ui_v2), student side and admin side: phones show logo, search and bell only. */
  v2?: boolean;
  /** New design on for this account, student or admin side: no text under 12px in the bar. */
  v2Chrome?: boolean;
  unread?: number;
  homeHref: string;
  role: string;
  gateRole: string;
  email: string | null;
  showSettings: boolean;
  viewModeSwitch?: React.ReactNode;
  /** The same switches as rows of the account menu. */
  viewModeMenu?: React.ReactNode;
  isAdminView: boolean;
}) {
  const pathname = usePathname() ?? "";
  if (isImmersiveSessionPath(pathname)) return null;
  const innerPage = isInnerStudentPath(pathname, gateRole);
  // Focus pages (questions, reading, a game): ☰ opens or folds the icon sidebar.
  const focusPage = !isAdminView && isFocusPath(pathname);

  return (
    <header data-chrome
      className={cn(
        "z-40 bg-card md:sticky md:top-0",
        v2 ? "border-b border-[var(--ds-hairline)]" : "border-b-2 border-foreground",
        // Lesson and material pages are focus pages: below laptop width their
        // own back bar replaces the masthead.
        innerPage && "hidden lg:block",
      )}
      style={{ paddingTop: "env(safe-area-inset-top)" }}
    >
      <div className="flex h-14 items-center gap-2 pl-5 pr-2 sm:gap-3 sm:pl-6 sm:pr-4 md:pl-4 lg:tall:h-16">
        <button
          type="button"
          onClick={() => toggleSidebar(focusPage)}
          aria-label="Show or hide the menu"
          className={cn(iconBtn, "hidden md:inline-flex", innerPage && "lg:hidden")}
        >
          <Menu className="size-5" aria-hidden />
        </button>

        {/* New design on phones: logo, search and bell only. Each page has its own way back, so a second Back here doubled it. */}
        <BackForward className={cn("shrink-0", v2 && "hidden md:flex")} />

        <Link
          href={homeHref}
          className="group/logo flex min-h-11 shrink-0 items-center gap-2 rounded-full pr-1 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
        >
          <span className="leading-none">
            <span className="block text-[1.35rem] font-black tracking-tight [font-stretch:125%]">VIBHA</span>
            <span className={cn("block text-muted-foreground", v2Chrome ? "type-caption" : "mt-[3px] text-[0.56rem] font-pix uppercase tracking-[0.06em]")}>
              {" "}
              {isAdminView ? "Admin" : "School of Psychology"}
            </span>
          </span>
          <span className="sr-only">, home</span>
        </Link>

        {/* Search: a real-looking box on tablet/desktop, an icon on phones. */}
        <button
          type="button"
          onClick={openSearch}
          aria-keyshortcuts="Control+K Meta+K /"
          className={cn(
            "group/search mx-auto hidden h-11 w-full min-w-0 max-w-xl items-center gap-3 rounded-full bg-background px-4 text-left text-sm text-muted-foreground outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 md:flex",
            v2
              ? "border border-[var(--ds-card-line)] transition-colors duration-[var(--ds-state)] hover:border-foreground"
              : "border-2 border-foreground transition-[box-shadow,transform,translate,scale] duration-fast ease-snappy hover:-translate-y-px hover:hard-shadow-sm",
          )}
        >
          <Search className="size-4 shrink-0 text-foreground" aria-hidden />
          {/* Tablets: the short word fits beside the account buttons; laptops get the full hint. */}
          <span className="flex-1 truncate">
            <span className="lg:hidden">Search</span>
            <span className="hidden lg:inline">{isAdminView ? "Search students, courses, batches, pages…" : "Search lectures, topics, medicines…"}</span>
          </span>
          <kbd aria-hidden className={cn("hidden rounded-md bg-card px-1.5 font-mono text-foreground lg:inline", v2 ? "border border-[var(--ds-card-line)] text-xs" : cn("border-2 border-foreground", v2Chrome ? "text-xs" : "text-[0.7rem]"))}>
            /
          </kbd>
        </button>

        <div className="ml-auto flex items-center gap-0.5 sm:gap-2 md:ml-0">
          <button type="button" onClick={openSearch} aria-label="Search" className={cn(iconBtn, "md:hidden")}>
            <Search className="size-5" aria-hidden />
          </button>
          {viewModeSwitch ? <div className={cn("hidden items-center gap-2 sm:flex", isAdminView && viewModeMenu && "md:hidden")}>{viewModeSwitch}</div> : null}
          <Link href="/notifications" aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"} className={cn(iconBtn, "relative")}>
            <Bell className="size-5" aria-hidden />
            {unread ? (
              <span aria-hidden className={TOP_BAR_COUNT}>
                {unread > 9 ? "9+" : unread}
              </span>
            ) : null}
          </Link>
          {isAdminView ? (
            <Link href={OPD_CALENDAR_HREF} aria-label="OPD calendar" title="OPD calendar" className={iconBtn}>
              <CalendarDays className="size-5" aria-hidden />
            </Link>
          ) : null}
          {/* Phones, admin: your own picture opens More, as in the app. */}
          {isAdminView && v2 ? (
            <Link href="/admin/more" aria-label="More" aria-current={pathname === "/admin/more" ? "page" : undefined} className="grid size-11 shrink-0 place-items-center rounded-full outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 active:scale-95 md:hidden">
              <Avatar email={email} />
            </Link>
          ) : null}
          <AccountMenu email={email} role={role} showSettings={showSettings} phone={!(v2)} extra={isAdminView ? viewModeMenu : undefined} />
        </div>
      </div>
    </header>
  );
}
