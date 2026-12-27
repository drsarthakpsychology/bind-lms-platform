"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { instantClock } from "./format";

/** "You left at 12 pm. By mistake?" with Undo, for the 5 minutes after the press. The server decides if it is still in time. */
export function UndoLeave({ sessionId, outAt, until }: { sessionId: string; outAt: string; until: string }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState(false);
  const [over, setOver] = React.useState<string | null>(null);
  React.useEffect(() => {
    const t = window.setTimeout(
      () => {
        setOver(until);
        // The rest of the page says it too: now it is final.
        router.refresh();
      },
      Math.max(0, Date.parse(until) - Date.now()),
    );
    return () => window.clearTimeout(t);
  }, [until, router]);
  if (over === until) return null;
  const undo = async () => {
    if (busy) return;
    setBusy(true);
    const r = await import("@/app/(dashboard)/_clinic/bridge")
      .then((b) => b.undoLeave(sessionId))
      .catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (r.ok) toast.success(r.data.message);
    else toast.error(r.error);
    router.refresh();
  };
  return (
    <span className="flex min-w-0 flex-wrap items-center gap-x-3 type-small">
      <span className="[overflow-wrap:anywhere]">
        You left at {instantClock(outAt)}. By mistake? You can undo it until {instantClock(until)}.
      </span>
      <button type="button" disabled={busy} aria-busy={busy} onClick={() => void undo()} className="inline-flex min-h-11 items-center font-semibold text-link underline-offset-4 outline-none hover:underline focus-visible:underline">
        {busy ? "Undoing" : "Undo"}
      </button>
    </span>
  );
}
