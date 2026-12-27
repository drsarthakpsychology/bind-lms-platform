import { permissions } from "@/lib/permissions";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { pushSetupProblem } from "@/push";

/**
 * Notices are asked for after the first useful thing a person does (a lecture finished, attendance marked, work
 * handed in), never at the door. Not now: asked once more after two weeks, then never again. Without a look: drawn by
 * src/screens/notice-ask.tsx today and by src/next/gates/ask.tsx in the new app.
 */
const KEY = "vibha.notices.asked.v1";
const AGAIN_MS = 14 * 24 * 3600_000;
export const noticeAskStore = createStore<{ open: boolean }>({ open: false });
let after: (() => void) | null = null;

export function mayAskAgain(saved: string | null, now: number): boolean {
  if (!saved) return true;
  const [times, at] = saved.split(":").map(Number);
  return times === 1 && Number.isFinite(at) && now - at! > AGAIN_MS;
}

/** Call after something useful. True when the question is now showing; `then` runs when it closes. */
export async function askForNotices(then?: () => void): Promise<boolean> {
  try {
    if (noticeAskStore.get().open || pushSetupProblem() !== null) return false;
    const state = await permissions.read("notifications");
    if (state !== "ask" && state !== "retry") return false;
    const saved = await prefs.get(KEY);
    if (!mayAskAgain(saved, Date.now())) return false;
    await prefs.set(KEY, `${saved ? 2 : 1}:${Date.now()}`);
    after = then ?? null;
    noticeAskStore.set({ open: true });
    return true;
  } catch {
    return false;
  }
}

export function closeNoticeAsk(): void {
  noticeAskStore.set({ open: false });
  const run = after;
  after = null;
  run?.();
}
