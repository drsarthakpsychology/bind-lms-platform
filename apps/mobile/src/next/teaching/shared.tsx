import * as React from "react";

import { messageOf } from "@/api/errors";
import { queryClient } from "@/api/queries";
import { useAdminRole } from "@/admin/role";
import { haptic } from "@/lib/haptics";
import { useBatch } from "@/next/api/teaching";
import { changed, Panel, Row, say, T, type Action } from "@/next/kit";

/** The batch on top of a page. Press it to see another one. One batch: only its name. */
export function useBatchTop() {
  const b = useBatch();
  const [open, setOpen] = React.useState(false);
  const many = b.list.length > 1;
  const panel = (
    <Panel open={open} onClose={() => setOpen(false)} title="Which batch?">
      <T tone="soft">Teaching shows one batch at a time.</T>
      {b.list.map((x) => (
        <Row
          key={x.id}
          title={x.name}
          picked={x.id === b.id}
          testID={`batch-${x.id}`}
          onPress={() => {
            b.pick(x.id);
            setOpen(false);
          }}
        />
      ))}
    </Panel>
  );
  return { ...b, top: { over: b.name || undefined, ...(many ? { onOver: () => setOpen(true) } : {}) }, panel };
}

/** Do it now, tell every place, and say in words when it did not work. For a `Button`: it comes back by itself. */
export async function attempt<R>(run: () => Promise<R>, action?: Action, done?: string): Promise<R> {
  try {
    const r = await run();
    if (action) changed(action);
    if (done) say(done);
    return r;
  } catch (e) {
    haptic.warn();
    say(messageOf(e));
    throw e;
  }
}
/** The same for a small button or a switch, which has no "failed" of its own. */
export const quietly = (run: () => Promise<unknown>, action?: Action, done?: string): void => void attempt(run, action, done).catch(() => undefined);

/** Change what is on the screen before the server answers; gives back how to undo exactly that. */
export function patch<D>(key: readonly unknown[], change: (d: D) => D): () => void {
  const was = queryClient.getQueryData<D>(key);
  if (was === undefined) return () => undefined;
  queryClient.setQueryData<D>(key, change(was));
  return () => queryClient.setQueryData(key, was);
}

/** Only a Super Admin changes things. Others see everything and one line. */
export function useMay(): { may: boolean; line: React.ReactNode } {
  const { canWrite } = useAdminRole();
  return { may: canWrite, line: canWrite ? null : <T tone="soft">Only a Super Admin can change this.</T> };
}
