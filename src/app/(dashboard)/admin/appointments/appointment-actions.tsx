"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { decideCall, markCallCompleted } from "./actions";
import { btn } from "../_v2/kit";

/**
 * Accept / Reject for a pending booking, Mark done for a scheduled one. The
 * row stays on the page; the page refreshes once the save lands so the booking
 * moves to its new list.
 */
export function DecideButtons({ id, kind }: { id: string; kind: "pending" | "accepted" }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function run(fn: () => Promise<{ error: string | null }>) {
    if (busy) return;
    setBusy(true);
    setError(null);
    const r = await fn().catch(() => ({ error: "Could not reach the server. Check your connection and try again." }));
    setBusy(false);
    if (r.error) return setError(r.error);
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      {kind === "pending" ? (
        <>
          <button type="button" className={btn.primary} disabled={busy} onClick={() => run(() => decideCall(id, "accepted"))}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : null} Accept
          </button>
          <button type="button" className={btn.danger} disabled={busy} onClick={() => run(() => decideCall(id, "rejected"))}>
            Reject
          </button>
        </>
      ) : (
        <button type="button" className={btn.quiet} disabled={busy} onClick={() => run(() => markCallCompleted(id))}>
          Mark done
        </button>
      )}
      {error ? (
        <span role="alert" className="text-caption text-status-alert-fg">
          {error}
        </span>
      ) : null}
    </div>
  );
}
