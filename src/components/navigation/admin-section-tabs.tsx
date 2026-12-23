"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MoreHorizontal } from "lucide-react";

import { tabClass, tabStrip } from "@/components/ds/parts";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { adminPlaceTabs, type TabLink } from "@/components/navigation/blocks-config";
import { adminSectionFor } from "@/components/navigation/nav-config";
import { cn } from "@/lib/utils";

/**
 * The tab strip at the top of each admin place (Content, People, Review,
 * System): the second level of navigation, like Shopify's or Gmail's tabs.
 * Scrolls sideways on phones; the active tab scrolls itself into view.
 */
export function AdminSectionTabs({
  v2 = false,
  viewOnly = false,
  blocks = false,
}: {
  /** The Blocks look: the tabs of the seven places (blocks-config.ts), with a second row where a tab holds several pages. */
  blocks?: boolean;
  /** New design: quiet underlined tabs, no eyebrow, hairline edge. */
  v2?: boolean;
  /** A View Admin: tabs for Super Admin pages are left out (those pages send them back). */
  viewOnly?: boolean;
}) {
  const pathname = usePathname() ?? "";
  const section = adminSectionFor(pathname);
  const activeRef = React.useRef<HTMLAnchorElement>(null);

  React.useEffect(() => {
    activeRef.current?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [pathname]);

  if (blocks) {
    const at = adminPlaceTabs(pathname, viewOnly);
    if (!at || !at.tabs.length) return null;
    return (
      <div className="mb-[var(--ds-5)] flex min-w-0 flex-col gap-2 md:mb-[var(--ds-6)]">
        <PlaceTabs label={`${at.place.label} pages`} tabs={at.tabs} path={pathname} />
        {at.sub.length > 1 ? <PlaceTabs label={`${at.tabs.find((t) => t.current)?.label ?? at.place.label} pages`} tabs={at.sub} path={pathname} quiet /> : null}
      </div>
    );
  }

  const tabs = section ? section.tabs.filter((t) => !t.hidden && !(viewOnly && t.superOnly)) : [];
  if (!section || tabs.length < 2) return null;
  const activeHref = [...section.tabs]
    .filter((t) => pathname === t.href || pathname.startsWith(t.href + "/"))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  if (v2) {
    return (
      <nav aria-label={`${section.label} pages`} className="mb-[var(--ds-6)] w-full min-w-0 border-b border-[var(--ds-hairline)]">
        <ul className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => {
            const active = t.href === activeHref;
            return (
              <li key={t.href} className="shrink-0">
                <Link
                  ref={active ? activeRef : undefined}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex h-11 items-center border-b-2 px-3 type-small font-semibold whitespace-nowrap outline-none transition-colors duration-[var(--ds-state)] ease-[var(--ds-ease)] focus-visible:ring-2 focus-visible:ring-ring",
                    active ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  return (
    <div className="-mx-4 mb-6 border-b-2 border-foreground/10 px-4 sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
      <p className="text-eyebrow pt-1 text-link">{section.label}</p>
      <nav aria-label={`${section.label} pages`}>
        <ul className="-mb-0.5 flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {tabs.map((t) => {
            const active = t.href === activeHref;
            return (
              <li key={t.href} className="shrink-0">
                <Link
                  ref={active ? activeRef : undefined}
                  href={t.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative inline-flex h-12 items-center px-3 text-sm font-bold whitespace-nowrap transition-colors duration-fast",
                    "after:absolute after:inset-x-2 after:bottom-0 after:h-1 after:rounded-full after:transition-colors",
                    active
                      ? "text-foreground after:bg-link"
                      : "text-muted-foreground after:bg-transparent hover:text-foreground hover:after:bg-foreground/20",
                  )}
                >
                  {t.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

/**
 * One row of tabs, five at most: pages used now and then sit under the three
 * dots at the end (the open page always shows in the row). On a narrow phone
 * the row scrolls sideways and the open tab comes into view.
 */
function PlaceTabs({ label, tabs, path, quiet = false }: { label: string; tabs: TabLink[]; path: string; quiet?: boolean }) {
  const open = React.useRef<HTMLAnchorElement>(null);
  React.useEffect(() => {
    // Not scrollIntoView: that also moves where the first Tab press starts, past the skip link and the menu.
    const el = open.current;
    const strip = el?.parentElement;
    if (el && strip) strip.scrollLeft = el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2;
  }, [path]);
  const shown = tabs.filter((t) => !t.rare || t.current);
  const rare = tabs.filter((t) => t.rare && !t.current);
  return (
    <nav aria-label={label} className={cn("flex min-w-0 items-center", quiet ? "" : "border-b border-[var(--ds-hairline)]")}>
      <div data-ds-tabs className={cn(tabStrip, "gap-x-5 border-b-0")}>
        {shown.map((t) => (
          <Link key={t.href} href={t.href} ref={t.current ? open : undefined} data-ds-tab={quiet ? "sub" : ""} aria-current={t.current ? "page" : undefined} className={cn(tabClass(t.current), "whitespace-nowrap")}>
            {t.label}
          </Link>
        ))}
      </div>
      {rare.length ? (
        <DropdownMenu>
          <DropdownMenuTrigger aria-label={`More ${label}`} className="ds-press ml-auto grid size-11 shrink-0 cursor-pointer place-items-center rounded-md outline-hidden hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring">
            <MoreHorizontal className="size-5" aria-hidden />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {rare.map((t) => (
              <DropdownMenuItem key={t.href} asChild className="min-h-11">
                <Link href={t.href}>{t.label}</Link>
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </nav>
  );
}
