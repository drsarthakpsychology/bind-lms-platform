"use client";

import * as React from "react";
import { useRouter } from "next/navigation";

import type { Res } from "@/components/clinic/result";
import type { ClinicRoundAdmin, ClinicRoundPatchBody } from "@/lib/app-api/contract";
import { btn } from "../../_v2/kit";

/**
 * "Published. Undo" for a few minutes after publishing (owner, 20 Dec 2026).
 * Undo returns the schedule to review; the notices that were waiting are never
 * sent. Gone once the time is over.
 */
export function UndoPublish({ roundId, until, patch, previewHref }: { roundId: string; until: string; patch: (id: string, body: ClinicRoundPatchBody) => Promise<Res<ClinicRoundAdmin>>; previewHref: string }) {
  const router = useRouter();
  const end = Date.parse(until);
  const [now, setNow] = React.useState(() => Date.now());
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  React.useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, []);
  if (!Number.isFinite(end) || now >= end) return null;
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  const mm = Math.floor(left / 60);
  const ss = String(left % 60).padStart(2, "0");
  async function undo() {
    setBusy(true);
    setError(null);
    const r = await patch(roundId, { action: "undoPublish" }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(false);
    if (!r.ok) return setError(r.error);
    router.push(previewHref);
    router.refresh();
  }
  return (
    <div role="status" className="flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-md border-[1.5px] border-foreground bg-background px-4 py-3">
      <p className="type-small font-semibold">
        Published. <span className="font-normal text-muted-foreground">Undo for {mm}:{ss}</span>
      </p>
      <button type="button" className={btn.ink} disabled={busy} onClick={() => void undo()}>
        {busy ? "Undoing" : "Undo"}
      </button>
      {error ? (
        <p role="alert" className="w-full type-small text-status-alert-fg">
          {error}
        </p>
      ) : null}
    </div>
  );
}
