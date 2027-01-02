"use client";

import * as React from "react";
import Link from "next/link";
import { MoreHorizontal } from "lucide-react";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

export type FitTab = { key: string; href: string; label: React.ReactNode; count?: number | null; current: boolean; /** Used now and then: always under the dots, unless it is the open one. */ rare?: boolean };

/** Calls when the row or one of its tabs changes its size: a side panel opens, the dots come, a number grows. */
const sized = (row: HTMLElement | null, cb: () => void) => {
  window.addEventListener("resize", cb);
  const eye = row && typeof ResizeObserver !== "undefined" ? new ResizeObserver(cb) : null;
  if (row) for (const e of [row, ...row.children]) eye?.observe(e);
  return () => {
    window.removeEventListener("resize", cb);
    eye?.disconnect();
  };
};

/**
 * One row of tabs that are links. What does not fit whole stands under the three dots, so no word is ever cut. The
 * row wraps and shows its first line only; which ones fell to the next line is read from the page after it is drawn.
 */
export function FitTabs({ label, tabs, navClassName, rowClassName, tabClassName, openClassName, kind, data }: { label: string; tabs: FitTab[]; navClassName?: string; /** Holds the height of one line. */ rowClassName: string; tabClassName: string; openClassName: string; kind?: "sub" | ""; /** Marks for globals.css. */ data?: Record<`data-${string}`, string> }) {
  const row = React.useRef<HTMLDivElement>(null);
  const shown = tabs.filter((t) => !t.rare || t.current);
  const open = shown.find((t) => t.current)?.key;
  const list = shown.map((t) => t.key).join("|");
  /** Keys that fell off the first line, with the width and the tabs they were read for. */
  const [off, setOff] = React.useState("");
  const [lead, setLead] = React.useState(false);
  React.useLayoutEffect(() => {
    const read = () => {
      const all = [...(row.current?.children ?? [])] as HTMLElement[];
      const top = Math.min(...all.map((e) => e.offsetTop));
      const fell = all.filter((e) => e.offsetTop > top + 4).map((e) => e.dataset.key ?? "");
      setOff(fell.join("|"));
      // The open tab is never the one that is missing.
      if (open && fell.includes(open)) setLead(true);
    };
    read();
    const stop = sized(row.current, read);
    void document.fonts?.ready.then(() => row.current && read());
    return stop;
  }, [list, open, off]);
  const fell = new Set(off.split("|"));
  const under = tabs.filter((t) => (t.rare && !t.current) || (fell.has(t.key) && !t.current));
  return (
    <nav aria-label={label} {...data} className={cn("flex min-w-0 items-center", navClassName)}>
      <div ref={row} data-row className={cn("relative flex min-w-0 flex-1 flex-wrap content-start overflow-hidden", rowClassName)} {...(data?.["data-view-tabs"] === undefined ? { "data-ds-tabs": "" } : {})}>
        {shown.map((t) => (
          <span key={t.key} data-key={t.key} className={cn("flex shrink-0", lead && t.current && "-order-1", fell.has(t.key) && "invisible")}>
            <Link href={t.href} data-keep data-ds-tab={kind ?? ""} aria-current={t.current ? "page" : undefined} className={cn(tabClassName, "whitespace-nowrap", t.current ? openClassName : "")}>
              {t.label}
              {t.count ? <span className="type-caption text-muted-foreground type-num">{t.count}</span> : null}
            </Link>
          </span>
        ))}
      </div>
      {under.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More ${label}`} className="ds-press grid size-11 shrink-0 cursor-pointer place-items-center rounded-md outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
            <MoreHorizontal className="size-5" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {under.map((t) => (
              <DropdownMenuItem key={t.key} asChild className="min-h-11">
                <Link href={t.href}>
                  {t.label}
                  {t.count ? <span className="ml-auto pl-4 text-muted-foreground type-num">{t.count}</span> : null}
                </Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </nav>
  );
}
