import * as React from "react";

import { api } from "@/auth";
import { toast } from "@/ds";
import { permissions } from "@/lib/permissions";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { enablePush, pushSetupProblem } from "@/push";
import { PermissionAsk } from "./permission-ask";

/**
 * Notices are asked for after the first useful thing a student does (a
 * lecture finished, attendance marked, work handed in), never at the door.
 * Not now: asked once more after two weeks, then never again.
 */
const KEY = "vibha.notices.asked.v1";
const AGAIN_MS = 14 * 24 * 3600_000;
const store = createStore<{ open: boolean }>({ open: false });
let after: (() => void) | null = null;

export function mayAskAgain(saved: string | null, now: number): boolean {
  if (!saved) return true;
  const [times, at] = saved.split(":").map(Number);
  return times === 1 && Number.isFinite(at) && now - at! > AGAIN_MS;
}

/** Call after something useful. True when the question is now showing; `then` runs when it closes. */
export async function askForNotices(then?: () => void): Promise<boolean> {
  try {
    if (store.get().open || pushSetupProblem() !== null) return false;
    const state = await permissions.read("notifications");
    if (state !== "ask" && state !== "retry") return false;
    const saved = await prefs.get(KEY);
    if (!mayAskAgain(saved, Date.now())) return false;
    await prefs.set(KEY, `${saved ? 2 : 1}:${Date.now()}`);
    after = then ?? null;
    store.set({ open: true });
    return true;
  } catch {
    return false;
  }
}

function close(): void {
  store.set({ open: false });
  const run = after;
  after = null;
  run?.();
}

/** Mounted once, over the app. */
export function NoticeAsk({ active }: { active: boolean }) {
  const open = store.use((s) => s.open);
  return (
    <PermissionAsk
      kind="notifications"
      open={open && active}
      onClose={close}
      onAllowed={() => {
        close();
        toast.show("Notices are on");
      }}
      why="We tell you when a class changes, a new lecture opens, or a leave or doubt is answered."
      ifNo="If you say no, everything still waits for you under the bell."
      ask={async () => {
        const s = await enablePush();
        if (s === "granted") {
          await api.put("/notifications/preferences", { push: true }).catch(() => undefined);
          return true;
        }
        close();
        if (s === "unavailable") toast.show("Notices do not work in this version of the app yet. They wait under the bell.", 6000);
        return false;
      }}
    />
  );
}
