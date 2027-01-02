import { AsyncLocalStorage } from "node:async_hooks";
import type { NotifyInput } from "./send";

/**
 * Notices that wait: while `captureNotices` runs, the two senders (notifyClinic and
 * sendNotifications) hand their notice over here instead of sending it. Who captures decides what
 * happens to them (src/lib/notify/hold.ts: ten seconds of Undo). Outside of it nothing changes.
 */
export type ClinicNotice = { userIds: readonly string[]; title: string; text: string; sentBy: string | null; link?: string; linkLabel?: string; lock?: { title?: string; body: string } };
export type HeldNotice = { via: "clinic"; input: ClinicNotice } | { via: "send"; input: NotifyInput };

const store = new AsyncLocalStorage<HeldNotice[]>();

export type Captured<T> = { notices: HeldNotice[] } & ({ ok: true; result: T } | { ok: false; error: unknown });

/** Runs `work` and answers the notices it would have sent, also when it stopped half way. */
export async function captureNotices<T>(work: () => Promise<T>): Promise<Captured<T>> {
  const notices: HeldNotice[] = [];
  try {
    return { ok: true, result: await store.run(notices, work), notices };
  } catch (error) {
    return { ok: false, error, notices };
  }
}

/** For the senders: true when the notice was taken and must not be sent now. */
export function keepNotice(n: HeldNotice): boolean {
  const list = store.getStore();
  if (!list) return false;
  list.push(n);
  return true;
}
