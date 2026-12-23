import * as React from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/** A side road in the notes: one closed line that says what is inside, opened in place. */
export function GoDeeper({ title, v2, children }: { title?: string; v2: boolean; children: React.ReactNode }) {
  return (
    <details className={cn("group", v2 ? "border-y border-[var(--ds-hairline)]" : "rounded-2xl border-2 border-foreground/30 bg-card px-4")}>
      <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 py-2.5 text-base leading-snug outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
        <ChevronRight aria-hidden className="size-5 shrink-0 text-link transition-transform group-open:rotate-90 motion-reduce:transition-none" />
        <span className="min-w-0 [overflow-wrap:anywhere]">
          <span className="font-semibold text-link">Go deeper{title ? ":" : ""}</span> {title}
        </span>
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}
