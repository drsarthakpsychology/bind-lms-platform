"use client";

import * as React from "react";
import { flushSync } from "react-dom";
import { Printer } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * True while the page is being printed (the Print button, or Ctrl+P). A reading
 * page then draws every part, not only the ones opened so far. The change is
 * made before the browser takes its picture, hence flushSync.
 */
export function usePrinting(): boolean {
  const [on, setOn] = React.useState(false);
  React.useEffect(() => {
    const before = () => flushSync(() => setOn(true));
    const after = () => setOn(false);
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);
  return on;
}

/** Print, on computers only: a phone prints from its own Share menu. The menu, bars and buttons stay off the paper (globals.css, Print). */
export function PrintButton({ className }: { className?: string }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={cn(
        "hidden min-h-11 shrink-0 items-center gap-1.5 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] px-4 text-sm font-semibold outline-none transition-colors hover:border-foreground focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:inline-flex",
        className,
      )}
    >
      <Printer className="size-4" aria-hidden /> Print
    </button>
  );
}
