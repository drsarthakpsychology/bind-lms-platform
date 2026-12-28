"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { trackEvent } from "@/lib/analytics";

/**
 * Fires a $pageview event on every client-side route change (App Router
 * transitions don't trigger full page loads, so this is the only way a SPA
 * navigation is measured). Renders nothing. No-op without a PostHog key.
 *
 * Only the path is sent, never what follows "?" in the address. Rendered once
 * in the root layout.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  React.useEffect(() => {
    trackEvent("$pageview", {
      path: pathname ?? null,
      route: pathname ?? null,
    });
  }, [pathname]);

  return null;
}
