"use client";

import * as React from "react";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

/** A quiet Copy button that puts a migration's SQL on the clipboard. */
export function CopySqlButton({ sql }: { sql: string }) {
  const [copied, setCopied] = React.useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(sql);
      setCopied(true);
      toast.success("SQL copied");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error("Could not copy. Open the file and copy its SQL by hand.");
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-[var(--ds-radius)] border-[1.5px] border-[var(--ds-card-line)] px-4 py-2 type-small font-semibold text-foreground transition-colors duration-[var(--ds-state)] outline-hidden hover:border-foreground hover:bg-[var(--ds-tint)] focus-visible:ring-2 focus-visible:ring-ring active:bg-[var(--ds-tint)] [&_svg]:size-4 [&_svg]:shrink-0"
    >
      {copied ? <Check aria-hidden /> : <Copy aria-hidden />}
      {copied ? "Copied" : "Copy SQL"}
    </button>
  );
}
