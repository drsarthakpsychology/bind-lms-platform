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
 * Which tabs have no room, by their place in the row. The open one always stays; the others are kept from the first on,
 * and after the first that does not fit none comes back, so the order on screen is always the order of the list.
 */
export function noRoom(widths: readonly number[], open: number, room: number, gap: number): number[] {
  const out: number[] = [];
  let used = open >= 0 ? (widths[open] ?? 0) + gap : 0;
  widths.forEach((w, i) => {
    if (i === open) return;
    if (!out.length && used + w <= room + 0.01) used += w + gap;
    else out.push(i);
  });
  return out;
}

/**
 * One row of tabs that are links. What does not fit whole stands under the three dots, so no word is ever cut. The
 * tabs never change places: the open one stays where it belongs and the ones without room leave the row. Before the
 * page has been measured the row wraps and shows its first line only.
 */
export function FitTabs({ label, tabs, navClassName, rowClassName, tabClassName, openClassName, kind, data }: { label: string; tabs: FitTab[]; navClassName?: string; /** Holds the height of one line. */ rowClassName: string; tabClassName: string; openClassName: string; kind?: "sub" | ""; /** Marks for globals.css. */ data?: Record<`data-${string}`, string> }) {
  const row = React.useRef<HTMLDivElement>(null);
  const shown = tabs.filter((t) => !t.rare || t.current);
  const open = shown.find((t) => t.current)?.key;
  const list = shown.map((t) => t.key).join("|");
  /** Keys that have no room in the row. */
  const [off, setOff] = React.useState("");
  React.useLayoutEffect(() => {
    const read = () => {
      const el = row.current;
      const room = el?.getBoundingClientRect().width ?? 0;
      if (!el || !room) return;
      const all = [...el.children] as HTMLElement[];
      const away = noRoom(all.map((e) => e.getBoundingClientRect().width), all.findIndex((e) => e.dataset.key === open), room, parseFloat(getComputedStyle(el).columnGap) || 0);
      setOff(away.map((i) => all[i]!.dataset.key ?? "").join("|"));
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
          <span key={t.key} data-key={t.key} className={cn("flex shrink-0", fell.has(t.key) && !t.current && "invisible absolute")}>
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
