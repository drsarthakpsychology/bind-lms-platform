"use client";

import { usePathname } from "next/navigation";

import { tabClass } from "@/components/ds/parts";
import { adminPlaceTabs, type TabLink } from "@/components/navigation/admin-places";
import { FitTabs } from "@/components/navigation/fit-tabs";

/**
 * The tabs at the top of each admin page: the pages of its place
 * (admin-places.ts), and a second row where a tab holds several pages.
 */
export function AdminSectionTabs({ viewOnly = false }: { /** A View Admin: tabs for Super Admin pages are left out (those pages send them back). */ viewOnly?: boolean }) {
  const pathname = usePathname() ?? "";
  const at = adminPlaceTabs(pathname, viewOnly);
  if (!at || !at.tabs.length) return null;
  return (
    <div className="mb-[var(--ds-5)] flex min-w-0 flex-col gap-2 md:mb-[var(--ds-6)]">
      <PlaceTabs label={`${at.title} pages`} tabs={at.tabs} path={pathname} />
      {at.sub.length > 1 ? <PlaceTabs label={`${at.tabs.find((t) => t.current)?.label ?? at.title} pages`} tabs={at.sub} path={pathname} quiet /> : null}
    </div>
  );
}

/** One row of tabs. Pages used now and then, and on a phone those that do not fit whole, are under the three dots. */
function PlaceTabs({ label, tabs, path, quiet = false }: { label: string; tabs: TabLink[]; path: string; quiet?: boolean }) {
  return (
    <FitTabs
      key={path}
      label={label}
      kind={quiet ? "sub" : ""}
      tabs={tabs.map((t) => ({ key: t.href, href: t.href, label: t.label, current: t.current, rare: t.rare }))}
      navClassName={quiet ? "" : "border-b border-[var(--ds-hairline)]"}
      rowClassName={quiet ? "h-11" : "-mb-px h-[calc(3rem+1px)] gap-x-5"}
      tabClassName={tabClass(false)}
      openClassName="text-foreground after:bg-foreground"
    />
  );
}
