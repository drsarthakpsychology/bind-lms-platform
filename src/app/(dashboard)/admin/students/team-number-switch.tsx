"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { hideTeamNumber } from "./details-edit-actions";

/** On a student's page: does the OPD team see this number? For somebody with a reason, the admin takes it out. */
export function TeamNumberSwitch({ userId, ready, hidden, told, hasNumber, asked = null, canWrite }: { userId: string; ready: boolean; hidden: boolean; told: boolean; hasNumber: boolean; /** Their message with a reason, not decided yet. */ asked?: string | null; canWrite: boolean }) {
  const router = useRouter();
  const [error, setError] = React.useState<string | null>(null);
  const [on, setOn] = React.useOptimistic(!hidden);
  const [pending, start] = React.useTransition();
  if (!ready) return null;
  const line = !on ? "Their team reads: Ask Kavya." : !hasNumber ? "They have no number yet. They are asked for it the next time they open VIBHA." : told ? "Their team can call them." : "Not yet: they have not opened the page about it.";
  const flip = (show: boolean) =>
    start(async () => {
      setOn(show);
      setError(null);
      const r = await hideTeamNumber(userId, !show).catch(() => ({ error: "That did not go through. Check your connection and try again." }));
      if (r.error) setError(r.error);
      else router.refresh();
    });
  return (
    <div className="mt-3 flex min-w-0 flex-col gap-1">
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold">
        <input type="checkbox" role="switch" className="size-5 shrink-0" checked={on} disabled={!canWrite || pending} onChange={(e) => flip(e.target.checked)} />
        The OPD team sees their number
      </label>
      <p className="text-sm text-muted-foreground">
        {line}
        {asked ? (
          <>
            {" "}
            <Link href={`/admin/doubts/${asked}`} className="font-semibold text-link hover:underline">
              They wrote you why. Decide there.
            </Link>
          </>
        ) : null}
      </p>
      {error ? (
        <p role="alert" className="text-sm font-semibold text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
