import * as React from "react";

import { cn } from "@/lib/utils";

/**
 * My OPD days, in order on a phone: the day card, my days, the other pages.
 * From 1024px the card stands at the left with the other pages under it and my
 * days beside both, so nothing stops halfway and no half stays empty.
 */
export function OpdPlanColumns({ card, links, children }: { /** The day that matters now. Without it everything is one column. */ card: React.ReactNode; links: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className={cn("grid min-w-0 grid-cols-[minmax(0,1fr)] gap-[var(--ds-section)]", card && "lg:grid-cols-2 lg:grid-rows-[auto_1fr] lg:gap-x-10 lg:gap-y-8")}>
      {card ? <div className="min-w-0">{card}</div> : null}
      <div className={cn("flex min-w-0 flex-col gap-[var(--ds-section)]", card && "lg:col-start-2 lg:row-span-2 lg:row-start-1")}>{children}</div>
      <div className={cn("min-w-0", card && "lg:col-start-1 lg:row-start-2")}>{links}</div>
    </div>
  );
}
