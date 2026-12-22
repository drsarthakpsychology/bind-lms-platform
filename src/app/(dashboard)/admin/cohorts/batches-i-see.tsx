"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { BatchLine } from "@/lib/people/visible";
import { Block, Notice, rowList } from "../_v2/kit";
import { setBatchSeenAction } from "./batches-actions";

/** One setting for the whole admin side: a ticked batch and its students show in lists, counts, searches and pickers. */
export function BatchesISee({ batches, canWrite }: { batches: BatchLine[]; canWrite: boolean }) {
  const router = useRouter();
  const [pending, setPending] = React.useState<Record<string, boolean>>({});
  const [error, setError] = React.useState<string | null>(null);
  if (!batches.length) return null;
  const set = async (id: string, seen: boolean) => {
    setPending((p) => ({ ...p, [id]: seen }));
    setError(null);
    const r = await setBatchSeenAction(id, seen).catch(() => ({ error: "Could not reach the server. Check your internet, then try again." }));
    if (r.error) setError(r.error);
    else router.refresh();
    setPending(({ [id]: _done, ...rest }) => (r.error ? rest : { ...rest, [id]: seen }));
  };
  return (
    <Block title="Batches I see">
      <p className="mb-2 type-small text-muted-foreground">Only ticked batches and their students show in admin. Students keep their own access.</p>
      <ul className={rowList}>
        {batches.map((b) => (
          <li key={b.id}>
            <label className="flex min-h-12 cursor-pointer items-center gap-3 type-body">
              <input type="checkbox" className="size-5 accent-[var(--link)]" checked={pending[b.id] ?? b.seen} disabled={!canWrite} onChange={(e) => void set(b.id, e.target.checked)} />
              <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{b.name}</span>
              {b.ended ? <span className="type-small text-muted-foreground">Ended</span> : null}
            </label>
          </li>
        ))}
      </ul>
      {error ? <Notice tone="alert">{error}</Notice> : null}
    </Block>
  );
}
