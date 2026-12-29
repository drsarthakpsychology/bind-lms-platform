"use client";

import * as React from "react";
import Link from "next/link";
import { Share2, Check } from "lucide-react";
import { markLinkedinTaskDone } from "@/lib/achievements/linkedin-reminder-actions";

/**
 * A non-blocking "remaining task" card shown on the dashboard until the student
 * marks their credentials as shared on LinkedIn. Dismissing it is persistent
 * (server-side), so it stops reappearing on future logins.
 */
export function LinkedinReminder() {
  const [done, setDone] = React.useState(false);
  const [busy, setBusy] = React.useState(false);

  if (done) return null;

  return (
    <div className="flex flex-wrap items-center gap-3 rounded-2xl border-2 border-foreground bg-primary p-4 text-primary-foreground hard-shadow-sm">
      <Share2 className="size-5 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1">
        <p className="font-bold">Add your VIBHA credentials to LinkedIn</p>
        <p className="text-small text-primary-foreground/80">Share your membership and achievements, then mark this task done.</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href="/achievements" className="inline-flex h-9 items-center rounded-full border-2 border-foreground bg-card px-3 text-xs font-bold text-foreground hover:bg-muted">
          View my credentials
        </Link>
        <button
          type="button"
          disabled={busy}
          onClick={async () => {
            setBusy(true);
            const r = await markLinkedinTaskDone();
            if (r.ok) setDone(true);
            setBusy(false);
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full border-2 border-foreground bg-card px-3 text-xs font-bold text-foreground hover:bg-muted"
        >
          <Check className="size-3.5" aria-hidden /> I&apos;ve shared it
        </button>
      </div>
    </div>
  );
}
