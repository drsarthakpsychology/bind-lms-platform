"use client";

import * as React from "react";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { bareEvent } from "@/lib/analytics/bare-url";
import { installBareRequests } from "@/lib/analytics/bare-requests";

/**
 * Vercel Web Analytics (traffic) and Speed Insights (real-user Core Web
 * Vitals). They learn which page was opened, never what follows "?" in its
 * address. Renders nothing.
 */
export function SiteStats() {
  // A layout effect runs before the effects that load the two scripts.
  React.useLayoutEffect(() => installBareRequests(), []);
  return (
    <>
      <Analytics beforeSend={bareEvent} />
      <SpeedInsights beforeSend={bareEvent} />
    </>
  );
}
