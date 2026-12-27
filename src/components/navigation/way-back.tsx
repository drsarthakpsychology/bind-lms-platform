"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { behindFor, cameFrom, isOneThing, placeName, wayBack, type Behind } from "@/lib/nav/way-back";
import { cn } from "@/lib/utils";

/** Rules and names: lib/nav/way-back.ts. */

type Entry = { url: string | null; index: number };
type Nav = EventTarget & { entries(): Entry[]; currentEntry: Entry | null };
/** The browser's own list of this tab's pages. Older browsers have none: every back link is then its plain parent link. */
const nav = (): Nav | null => (typeof window === "undefined" ? null : ((window as unknown as { navigation?: Nav }).navigation ?? null));

const urlOf = (e: Entry): string | null => {
  if (!e.url) return null;
  const u = new URL(e.url);
  return u.pathname + u.search;
};
// A moment later: the event fires while the page is still being put in place, where React allows no update.
const subscribe = (fn: () => void) => {
  const n = nav();
  const later = () => void window.setTimeout(fn, 0);
  n?.addEventListener("currententrychange", later);
  return () => n?.removeEventListener("currententrychange", later);
};
/** The pages up to and with the current one, as one string so React can compare it. */
const snapshot = () => {
  const n = nav();
  const at = n?.currentEntry?.index ?? -1;
  if (!n || at < 0) return "";
  return n.entries().slice(0, at + 1).map((e) => urlOf(e) ?? "").join("\n");
};

/** The pages behind this one, oldest first. Empty on the server and on the first paint. */
export function useBehind(): Behind {
  const s = React.useSyncExternalStore(subscribe, snapshot, () => "");
  const here = usePathname() ?? "";
  return React.useMemo(() => {
    const all = s ? s.split("\n") : [];
    // While a page opens the address may still be the old one: only this page itself is taken off.
    if (all.length && all[all.length - 1]!.split("?")[0] === here) all.pop();
    return all;
  }, [s, here]);
}

/** Steps back to a page behind us, scroll and filters kept, then asks the server for what changed meanwhile. */
export function useStepBack() {
  const router = useRouter();
  return React.useCallback(
    (url: string): boolean => {
      const n = nav();
      const at = n?.currentEntry?.index ?? -1;
      if (!n || at < 1) return false;
      const all = n.entries();
      for (let i = at - 1; i >= 0; i--) {
        const e = all[i];
        if (!e || urlOf(e) !== url) continue;
        window.addEventListener("popstate", () => window.setTimeout(() => router.refresh(), 0), { once: true });
        window.history.go(i - at);
        return true;
      }
      return false;
    },
    [router],
  );
}

/** After the last decision of a queue: back to its list as it was left, or the list itself when it is not behind us. */
export function useGoUp() {
  const router = useRouter();
  const behind = useBehind();
  const step = useStepBack();
  return React.useCallback(
    (href: string) => {
      const was = behindFor(behind, href);
      if (!was || !step(was)) router.replace(href);
    },
    [behind, router, step],
  );
}

type LinkProps = Omit<React.ComponentProps<typeof Link>, "href">;

const plain = (e: React.MouseEvent) => e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

function StepLink({ to, step, onClick, ...rest }: LinkProps & { to: string; step: boolean }) {
  const go = useStepBack();
  return (
    <Link
      {...rest}
      href={to}
      onClick={(e) => {
        onClick?.(e);
        if (step && !e.defaultPrevented && plain(e) && go(to)) e.preventDefault();
      }}
    />
  );
}

/** A link up to a parent page: the copy behind us when there is one, else the page itself. Its words never change. */
export function UpLink({ href, ...rest }: LinkProps & { href: string }) {
  const was = behindFor(useBehind(), href);
  return <StepLink {...rest} to={was ?? href} step={Boolean(was)} />;
}

/** The way back above a title: where we came from by its name, or the parent. */
export function WayBackLink({ href, label, icon, ...rest }: LinkProps & { href: string; label: React.ReactNode; icon?: React.ReactNode }) {
  const here = usePathname() ?? "";
  const way = wayBack(useBehind(), here, { href, label: "" });
  return (
    <StepLink {...rest} to={way.href} step={way.step}>
      {icon}
      <span className="min-w-0 [overflow-wrap:anywhere]">{way.label || label}</span>
    </StepLink>
  );
}

/**
 * Before the breadcrumb: "Back to Today" when the page we came from is not one
 * of its steps. `list` pages (no parent of their own) only offer one thing's
 * page (a student, a session), since every list is one press away in the menu.
 */
export function CameFrom({ steps, list = false }: { steps: string[]; list?: boolean }) {
  const here = usePathname() ?? "";
  const came = cameFrom(useBehind(), here);
  const name = came ? placeName(came) : null;
  if (!came || !name || steps.some((s) => s.split("?")[0] === came.split("?")[0]) || (list && !isOneThing(came))) return null;
  return (
    <StepLink
      to={came}
      step
      data-back
      className={cn("-ml-1 inline-flex min-h-11 w-fit items-center gap-1 px-1 type-small font-semibold text-foreground outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:min-h-8 [&_svg]:size-4 [&_svg]:shrink-0")}
    >
      <ChevronLeft aria-hidden />
      Back to {name}
    </StepLink>
  );
}
