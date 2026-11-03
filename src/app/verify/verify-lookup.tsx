"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { resolveVerification } from "./actions";

export function VerifyLookup() {
  const router = useRouter();
  const [input, setInput] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const r = await resolveVerification(input);
    if (r.url) router.push(r.url);
    else {
      setError(r.error);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Roll number, credential ID or URL"
            aria-label="Roll number, credential ID or URL"
            className="h-12 w-full rounded-full border-2 border-foreground bg-card pl-9 pr-3 text-small font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60"
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full border-2 border-foreground bg-primary px-5 text-sm font-bold text-primary-foreground hard-shadow-sm hover:-translate-y-0.5 hover:hard-shadow-md active:translate-x-0.5 active:translate-y-0.5 active:shadow-none disabled:opacity-60"
        >
          <Search className="size-4" aria-hidden /> {busy ? "Checking…" : "Verify"}
        </button>
      </div>
      {error ? <p className="rounded-lg border-2 border-foreground/15 bg-muted/50 px-3 py-2 text-small font-semibold text-destructive">{error}</p> : null}
    </form>
  );
}
