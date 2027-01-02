"use client";

import Link from "next/link";
import * as React from "react";
import { useRouter } from "next/navigation";
import { EndButton } from "@/components/admin/end-sheet";
import type { BatchLine } from "@/lib/people/visible";
import { Block, nameLink, Notice, rowList } from "../_v2/kit";
import { setBatchSeenAction } from "./batches-actions";

/**
 * Running batches with a tick: an unticked one and its students stay out of
 * lists, counts, searches and pickers. Ended batches sit under them, out of
 * everything until they are reopened here.
 */
export function BatchesISee({ batches, canWrite }: { batches: BatchLine[]; canWrite: boolean }) {
  const router = useRouter();
  const [pending, setPending] = React.useState<Record<string, boolean>>({});
  const [error, setError] = React.useState<string | null>(null);
  const running = batches.filter((b) => !b.ended);
  const ended = batches.filter((b) => b.ended);
  if (!batches.length) return null;
  const set = async (id: string, seen: boolean) => {
    setPending((p) => ({ ...p, [id]: seen }));
    setError(null);
    const r = await setBatchSeenAction(id, seen).catch(() => ({ error: "Could not reach the server. Check your internet, then try again." }));
    if (r.error) setError(r.error);
    else router.refresh();
    setPending((p) => ({ ...p, [id]: r.error ? !seen : seen }));
  };
  return (
    <>
      {/* One batch has nothing to choose, unless it is switched off now. */}
      {running.length > 1 || running.some((b) => !b.seen) ? (
        <Block id="batches-i-see" title="Batches I see">
          <p className="mb-2 type-small text-muted-foreground">Only ticked batches and their students show in admin. Students keep their own access.</p>
          <ul className={rowList}>
            {running.map((b) => (
              <li key={b.id}>
                <label className="flex min-h-12 cursor-pointer items-center gap-3 type-body">
                  <input type="checkbox" className="size-5 accent-[var(--link)]" checked={pending[b.id] ?? b.seen} disabled={!canWrite} onChange={(e) => void set(b.id, e.target.checked)} />
                  <span className="min-w-0 flex-1 font-semibold [overflow-wrap:anywhere]">{b.name}</span>
                </label>
              </li>
            ))}
          </ul>
          {error ? <Notice tone="alert">{error}</Notice> : null}
        </Block>
      ) : null}
      {ended.length ? (
        <Block title="Ended batches">
          <p className="mb-2 type-small text-muted-foreground">Out of every list, count and search. Their records and certificates are kept.</p>
          <ul className={rowList}>
            {ended.map((b) => (
              <li key={b.id} className="flex min-h-12 flex-wrap items-center justify-between gap-3 py-2">
                <Link href={`/admin/cohorts/${b.id}`} className={nameLink}>{b.name}</Link>
                {canWrite ? <EndButton target={{ kind: "batch", id: b.id, name: b.name, confirmWord: b.name, ended: true }} /> : null}
              </li>
            ))}
          </ul>
        </Block>
      ) : null}
    </>
  );
}
