"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { Eye, PanelLeftClose, PanelLeftOpen } from "lucide-react";

import { NavItems, type NavItem } from "@/components/navigation/nav-items";
import { isFocusPath } from "@/components/navigation/sections";
import { setFocusPref, useFocusPref } from "@/components/navigation/sidebar-state";
import { cn } from "@/lib/utils";

export type SidebarMode = "admin" | "student";

/**
 * Sidebar (YouTube-style guide). Full width with names on wide screens, a
 * slim rail on laptops and always on tablets (768-1023). On focus pages
 * (questions, reading, a game) it folds to icons on laptops and up, with an
 * open/fold control at the top; both choices are remembered per device
 * (sidebar-state.ts). Sizes live in globals.css, so the server render already
 * has the right width. The items are decided server-side (role, switches,
 * blocks): this component never makes authorization decisions.
 */
export function AppSidebar({
  items,
  studentSide = true,
  adminPreview = false,
  quiet = false,
  counts,
  className,
}: {
  /** What waits behind a place, by its address (admin). */
  counts?: Record<string, React.ReactNode>;
  /** New design (ui_v2): hairline edge, no hard borders. */
  quiet?: boolean;
  items: NavItem[];
  /** Student menu (focus pages fold it); admin view never folds. */
  studentSide?: boolean;
  /** An admin looking at the student side. */
  adminPreview?: boolean;
  className?: string;
}) {
  const pathname = usePathname() ?? "";
  const focus = studentSide && isFocusPath(pathname);

  return (
    <aside
      data-focus={focus ? "" : undefined}
      aria-label="Sections"
      className={cn("app-side flex h-full shrink-0 flex-col bg-card", quiet ? "border-r border-[var(--ds-hairline)]" : "border-r-2 border-foreground", className)}
    >
      {focus ? <FoldControl quiet={quiet} /> : null}
      <div className="side-scroll flex-1 overflow-x-hidden overflow-y-auto overscroll-contain px-3 py-4">
        <NavItems items={items} quiet={quiet} counts={counts} />
        {adminPreview ? (
          <p className="side-wide mt-5 flex items-start gap-2 rounded-xl border-2 border-dashed border-foreground px-3 py-2 text-caption font-semibold">
            <Eye className="mt-0.5 size-4 shrink-0" aria-hidden />
            You&apos;re seeing what students see.
          </p>
        ) : null}
      </div>
    </aside>
  );
}

/**
 * Open the folded sidebar, or fold it back to icons. Which icon and words
 * show follows the sidebar's width (CSS), so it is right before the page
 * finishes loading; aria-expanded follows the remembered choice.
 */
function FoldControl({ quiet = false }: { quiet?: boolean }) {
  const open = useFocusPref() === "full";
  return (
    <div className={cn("hidden px-3 py-2 lg:block", quiet ? "border-b border-[var(--ds-hairline)]" : "border-b-2 border-foreground")}>
      <button
        type="button"
        onClick={() => setFocusPref(open ? "icons" : "full")}
        aria-expanded={open}
        aria-label={open ? "Shrink menu to icons" : "Show full menu"}
        title={open ? "Shrink menu to icons" : "Show full menu"}
        className={cn(
          "side-fold min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl border-2 border-transparent px-3 text-sm font-bold text-foreground/80 outline-none transition-[color,background-color,box-shadow] duration-fast ease-snappy hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60",
          quiet ? "hover:bg-[var(--ds-tint)]" : "hover:border-foreground hover:bg-background",
        )}
      >
        <PanelLeftOpen className="fold-open size-5 shrink-0" aria-hidden />
        <PanelLeftClose className="fold-close size-5 shrink-0" aria-hidden />
        <span className="fold-text truncate" aria-hidden>
          Shrink menu
        </span>
      </button>
    </div>
  );
}
