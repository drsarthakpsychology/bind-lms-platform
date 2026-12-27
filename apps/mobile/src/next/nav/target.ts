import type { AppTarget } from "@/api/contract";
import { openWebsite } from "@/lib/open";
import { hrefFor } from "@/nav/targets";
import { say } from "@/next/kit/tell";
import { nextHref } from "./links";
import { open } from "./open";

/** Opens what the server points at (a row, a button, a notice) as a page of this app; the website only when it has none. */
export function openTarget(t: AppTarget | null | undefined): void {
  let href: string | null = null;
  try {
    href = t && typeof t === "object" ? hrefFor(t) : null;
  } catch {
    href = null;
  }
  if (href) return open(nextHref(href));
  const web = t && typeof t === "object" ? t.web : undefined;
  if (typeof web === "string" && web) openWebsite(web);
  else say("This page is not here any more.");
}
