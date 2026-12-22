"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import type { Res } from "@/components/clinic/result";
import { More, btn } from "../../_v2/kit";

/**
 * Students of the cohort who are not on the OPD list (owner, 23 Dec 2026): one
 * quiet, folded group on Trackers and Teams. No cases are asked of them and no
 * team waits for them. "Add to OPD" puts one back on the list, with Undo.
 */

export type AddToOpd = (body: { cohortId: string; onList: boolean; userIds: string[] }) => Promise<Res<unknown>>;
type Person = { userId: string; name: string | null; roll: string | null; detail?: string | null };

export function NotDoingOpd({ cohortId, people, add }: { cohortId: string; people: readonly Person[]; add?: AddToOpd }) {
  const router = useRouter();
  const [busy, setBusy] = React.useState<string | null>(null);
  if (!people.length) return null;
  const set = async (p: Person, onList: boolean) => {
    if (!add || busy) return;
    const name = p.name ?? "Student";
    setBusy(p.userId);
    const r = await add({ cohortId, onList, userIds: [p.userId] }).catch(() => ({ ok: false as const, error: "Could not reach the server. Try again." }));
    setBusy(null);
    if (!r.ok) return void toast.error(r.error);
    if (onList) toast.success(`${name} is on the OPD list. They choose morning or evening next.`, { duration: 8000, action: { label: "Undo", onClick: () => void set(p, false) } });
    else toast(`${name} is off the OPD list again.`);
    router.refresh();
  };
  return (
    <More summary={`Not doing OPD (${people.length})`}>
      <ul aria-label="Not doing OPD" className="flex min-w-0 flex-col divide-y divide-[var(--ds-hairline)] border-y border-[var(--ds-hairline)]">
        {people.map((p) => (
          <li key={p.userId} className="flex min-h-12 min-w-0 items-center justify-between gap-3 py-1.5 type-small">
            <span className="min-w-0 [overflow-wrap:anywhere]">
              <span className="font-semibold">{p.name ?? "Student"}</span>
              {p.roll ? <span className="ml-2 text-muted-foreground">{p.roll}</span> : null}
              {p.detail ? <span className="block text-muted-foreground type-num">{p.detail}</span> : null}
            </span>
            {add ? (
              <button type="button" className={btn.quiet} disabled={busy !== null} aria-label={`Add ${p.name ?? "this student"} to OPD`} onClick={() => void set(p, true)}>
                {busy === p.userId ? "Adding" : "Add to OPD"}
              </button>
            ) : null}
          </li>
        ))}
      </ul>
    </More>
  );
}
