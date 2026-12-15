"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import type { Person, StageId } from "@/lib/crm/people";
import { SAVE_FAILED } from "@/components/ds/save";
import { useRowPatches } from "@/components/admin/optimistic";
import { setStage } from "./actions";

/**
 * Moving people between stages on a board: the card lands in its new column
 * at once; a card already moving cannot be sent again; if the save fails the
 * card goes back and `error` says so in a plain line.
 */
export function useStageMoves(people: Person[]) {
  const router = useRouter();
  const moved = useRowPatches<StageId>(people);
  const [busy, setBusy] = React.useState<ReadonlySet<string>>(() => new Set());
  const [error, setError] = React.useState<string | null>(null);
  const stageOf = (p: Person): StageId => moved.patches.get(p.email) ?? p.stage;
  const move = async (p: Person, stage: StageId) => {
    if (busy.has(p.email) || stage === stageOf(p)) return;
    setError(null);
    setBusy((b) => new Set(b).add(p.email));
    moved.set([p.email], stage);
    const res = await setStage(p.email, stage).catch(() => ({ error: SAVE_FAILED }));
    setBusy((b) => {
      const n = new Set(b);
      n.delete(p.email);
      return n;
    });
    if (res.error) {
      moved.drop([p.email]);
      setError(`${p.name} did not move. ${res.error}`);
      return;
    }
    moved.settle([p.email]);
    router.refresh();
  };
  return { stageOf, move, isBusy: (p: Person) => busy.has(p.email), error };
}
