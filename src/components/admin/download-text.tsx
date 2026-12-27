"use client";

import * as React from "react";
import { Download } from "lucide-react";

import { cn } from "@/lib/utils";

/** A quiet link that saves a small piece of text (a CSV made on the server) as a file. */
export function DownloadText({ text, filename, type = "text/csv;charset=utf-8", className, children }: { text: string; filename: string; type?: string; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={() => {
        const url = URL.createObjectURL(new Blob([text], { type }));
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }}
      className={cn("inline-flex min-h-11 items-center gap-1.5 rounded type-small font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring lg:pointer-fine:min-h-0", className)}
    >
      <Download aria-hidden className="size-4 shrink-0" />
      {children}
    </button>
  );
}
