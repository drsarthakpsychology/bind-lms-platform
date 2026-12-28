import * as React from "react";

import { AppSidebar, type SidebarMode } from "@/components/navigation/app-sidebar";
import { MobileNav } from "@/components/navigation/mobile-nav";
import { BottomTabBar } from "@/components/navigation/bottom-tab-bar";
import { SidebarGate } from "@/components/navigation/sidebar-gate";
import { ShellContent } from "@/components/navigation/shell-content";
import { TopBar } from "@/components/navigation/top-bar";
import { SIDEBAR_BOOT_SCRIPT } from "@/components/navigation/sidebar-boot";
import { ADMIN_ITEMS, ADMIN_SECTIONS, studentItems, withLecturesHref } from "@/components/navigation/nav-config";
import { adminV2SidebarItems, v2SidebarItems } from "@/components/navigation/v2-config";
import { BLOCKS_ADMIN_ITEMS, blocksStudentItems } from "@/components/navigation/blocks-config";
import { FeelLayer } from "@/components/ds/feel-layer";
import { KeysHelp } from "@/components/navigation/keys-help";
import { PaletteHost } from "@/components/search/palette-host";
import { EnquiryBadge } from "@/components/admin/enquiry-count";
import { navCountId } from "@/components/navigation/sections";
import { InboxBadge } from "@/components/admin/inbox-badge";
import { InboxLink } from "@/components/navigation/inbox-link";
import { AddPeopleHost } from "@/components/admin/add-people-host";
import { ReactionLayer } from "@/components/reactions/reaction-layer";

/**
 * Application shell: the layout people already know from YouTube:
 *   - top bar: ☰ + logo, a big search box, bell, avatar menu
 *   - left: a sidebar that folds into a slim icon rail (☰ toggles it); on
 *     focus pages (questions, reading, a game) it folds to icons by itself
 *   - tablets (768-1023): the slim icon rail, ☰ opens the full menu drawer
 *   - phones (<768): a bottom tab bar with a "More" drawer
 * Server Component; interactive islands are composed in. On lesson/material
 * pages the sidebar steps aside so the video gets the width (YouTube's watch
 * page does the same).
 */
export function AppShell({
  role,
  mode,
  scope = "full",
  email = null,
  showStudy = false,
  blocked = [],
  viewModeSwitch,
  viewModeMenu,
  unread = 0,
  flags = {},
  v2 = false,
  blocks = false,
  clinic = true,
  lecturesHref = "/courses",
  children,
}: {
  /** Where Lectures opens: the student's one course when they have exactly one (no redirect hop), else /courses. */
  lecturesHref?: string;
  /** The new design (ui_v2, lib/ui/v2.ts): five places, quiet chrome. Students and the admin side. */
  v2?: boolean;
  /** The Blocks look (look_blocks, lib/ui/look.ts): sets data-look on the shell and the new places in the menus. */
  blocks?: boolean;
  /** Blocks: false for a student whose every batch has ended (no Clinic place). */
  clinic?: boolean;
  /** Feature switches (key to status): menu items whose switch is not on are hidden. */
  flags?: Record<string, string>;
  /** Unread notifications (bell badge). */
  unread?: number;
  role: "admin" | "student";
  mode: SidebarMode;
  scope?: "full" | "lectures_only";
  email?: string | null;
  /** True when Study (the course) is unlocked for students. */
  showStudy?: boolean;
  /** Sections switched off for this student (People → Access). */
  blocked?: string[];
  viewModeSwitch?: React.ReactNode;
  /** The same switches as rows of the account menu (tablets and computers, admin side). */
  viewModeMenu?: React.ReactNode;
  children: React.ReactNode;
}) {
  const isAdminView = role === "admin" && mode === "admin";
  const v2Student = v2 && !isAdminView;
  // Admin side, new design: the same quiet chrome as students (five phone tabs with a More screen, regrouped sidebar).
  const v2Admin = v2 && isAdminView;
  const items = blocks
    ? isAdminView
      ? BLOCKS_ADMIN_ITEMS
      : withLecturesHref(blocksStudentItems({ scope, showStudy, blocked, flags, clinic }), lecturesHref)
    : isAdminView ? (v2Admin ? adminV2SidebarItems(ADMIN_SECTIONS) : ADMIN_ITEMS) : withLecturesHref(v2Student ? v2SidebarItems({ scope, showStudy, blocked, flags }) : studentItems({ scope, showStudy, blocked, flags }), lecturesHref);
  // Admissions in the menu says how many enquiries nobody has dealt with.
  const counts = isAdminView
    ? {
        "/admin/people": (
          <React.Suspense fallback={null}>
            <EnquiryBadge id={navCountId("/admin/people")} />
          </React.Suspense>
        ),
      }
    : undefined;
  // The sidebar gate treats "admin previewing as student" like a student on
  // inner pages (they get the drill-down too).
  const gateRole = role === "admin" && mode === "student" ? "admin-preview" : role;
  // Lecture-only accounts can't open /settings (server-guarded), so don't link it.
  const showSettings = role === "admin" || scope === "full";

  return (
    <div className="min-h-dvh bg-background" data-ui={v2 ? "v2" : undefined} data-look={blocks ? "blocks" : undefined}>
      {/* The remembered sidebar size, set before the sidebar paints (no jump on load). */}
      <script dangerouslySetInnerHTML={{ __html: SIDEBAR_BOOT_SCRIPT }} />
      <a
        href="#main"
        className="sr-only z-50 rounded-md border-2 border-foreground bg-primary px-4 py-2 font-bold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      {/* Search palette: opens from the top bar, ⌘K or "/". */}
      <React.Suspense fallback={null}>
        <PaletteHost isAdmin={isAdminView} flags={flags} blocked={blocked} scope={scope} />
      </React.Suspense>
      {/* "?" shows the keys of the page. */}
      <KeysHelp />
      {/* Add people panel: one panel, opened from the palette, Home, Students and cohorts. */}
      {isAdminView ? (
        <React.Suspense fallback={null}>
          <AddPeopleHost />
        </React.Suspense>
      ) : null}

      <TopBar
        homeHref={isAdminView ? "/admin" : "/dashboard"}
        role={role}
        gateRole={gateRole}
        email={email}
        showSettings={showSettings}
        viewModeSwitch={viewModeSwitch}
        viewModeMenu={viewModeMenu}
        isAdminView={isAdminView}
        unread={unread}
        v2={v2Student || v2Admin}
        v2Chrome={v2}
        inboxSlot={
          isAdminView ? (
            // New design on phones: logo, search and bell only; Inbox is on the More screen.
            <span className={v2Admin ? "hidden md:contents" : "contents"}>
              <React.Suspense fallback={<InboxLink count={0} />}>
                <InboxBadge />
              </React.Suspense>
            </span>
          ) : null
        }
      />

      <div className="md:flex">
        <SidebarGate role={gateRole} fallback={null}>
          <div className="hidden shrink-0 md:block">
            <div className="sticky top-[var(--top-h)] z-30 h-[calc(100dvh-var(--top-h))]">
              <AppSidebar items={items} studentSide={!isAdminView} adminPreview={role === "admin" && mode === "student"} quiet={v2Student || v2Admin} counts={counts} />
            </div>
          </div>
        </SidebarGate>

        <main id="main" tabIndex={-1} className="min-w-0 flex-1 outline-hidden">
          <ShellContent>{children}</ShellContent>
        </main>
      </div>

      {/* Funny reactions on quiz answers (students; one pop-up app wide). */}
      {isAdminView ? null : <ReactionLayer />}

      {blocks ? <FeelLayer /> : null}
      <BottomTabBar mode={mode} scope={scope} showStudy={showStudy} blocked={blocked} v2={v2Student || v2Admin} blocks={blocks} clinic={clinic} lecturesHref={isAdminView ? undefined : lecturesHref} />
      <MobileNav
        items={items}
        viewModeSwitch={viewModeSwitch}
        email={email}
        role={role}
        showSettings={showSettings}
      />
    </div>
  );
}
