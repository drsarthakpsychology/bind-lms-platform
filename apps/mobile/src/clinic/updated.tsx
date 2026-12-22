import * as React from "react";

import { T } from "@/ds";
import { clockOf, dateLabel, istParts, todayIST } from "./logic";

/** "Updated 9:40 am" today, "Updated Tue 22 Dec, 9:40 am" before today. */
export function updatedLine(at: number, now = Date.now()): string {
  const clock = clockOf(new Date(at).toISOString());
  const day = istParts(at).date;
  return day === todayIST(now) ? `Updated ${clock}` : `Updated ${dateLabel(day)}, ${clock}`;
}

/** When what is on the page came from the server, so a saved copy never passes for a fresh one. */
export function Updated({ at }: { at: number | undefined }) {
  if (!at || !Number.isFinite(at) || at >= Number.MAX_SAFE_INTEGER) return null;
  return (
    <T v="caption" tone="muted" num testID="clinic-updated">
      {updatedLine(at)}
    </T>
  );
}
