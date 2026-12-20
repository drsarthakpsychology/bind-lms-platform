"use client";

import * as React from "react";

import { cn } from "@/lib/utils";
import { btn } from "../../_v2/kit";

/**
 * Download every session between two dates as one file. The file is fetched
 * first: a refusal (a View Admin, a bad range) shows a plain line instead of
 * saving the error as the file.
 */
export function RangeDownload({ href, label }: { href: string; label: string }) {
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  async function go() {
    if (busy) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(href, { cache: "no-store" });
      if (!res.ok) {
        const body = (await res.json().catch(() => null)) as { error?: unknown } | null;
        setError(typeof body?.error === "string" ? body.error : "The file was not made. Wait a minute, then download again.");
        return;
      }
      const name = /filename="([^"]+)"/.exec(res.headers.get("Content-Disposition") ?? "")?.[1] ?? "attendance.csv";
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      setError("Could not reach the server. Check your internet, then download again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <span className="flex min-w-0 flex-col gap-1">
      <button type="button" disabled={busy} onClick={() => void go()} className={cn(btn.quiet, "self-start")}>
        {busy ? "Making the file" : label}
      </button>
      {error ? (
        <span role="alert" className="type-small text-status-alert-fg [overflow-wrap:anywhere]">
          {error}
        </span>
      ) : null}
    </span>
  );
}
