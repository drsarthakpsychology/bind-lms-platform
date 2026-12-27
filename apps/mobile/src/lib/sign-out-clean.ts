import AsyncStorage from "@react-native-async-storage/async-storage";

import "./cache-clean";
import { DRAFT_PREFIX } from "./drafts";
import { onRealSignOut } from "./real-sign-out";
import { forgetRecents, RECENT_PREFIX } from "./recent";

/**
 * What this phone keeps for one account outside the server's copy: recently opened and
 * pinned lists, the Lab's last drawn results, replays of daily cases, which certificates were already celebrated.
 * On a shared phone the next person used to see them. Imported once by the root layout;
 * the keys are removed even when the screens that wrote them were never opened this run.
 */
export const ACCOUNT_KEYS = ["vibha.lab.shown", "vibha.moments.certs"];
/** Lab practicals: report drafts and runs not yet saved (src/lab/practical/api.ts). */
export const LAB_PRACTICAL_PREFIX = "vibha.lab.p.";
/** Key prefixes kept per account: the Testing Lab's unsent report drafts (src/practise/testing/data.ts), the Lab practicals' drafts and unsent runs, typed doubts and task answers (src/lib/drafts.ts), and everything the new app keeps for one person (src/next). */
export const ACCOUNT_PREFIXES = ["vibha.testing.draft:", LAB_PRACTICAL_PREFIX, DRAFT_PREFIX, "vibha.next."];

export async function clearAccountKeys(): Promise<void> {
  forgetRecents();
  let all: readonly string[] = [];
  try {
    all = await AsyncStorage.getAllKeys();
  } catch {
    all = [];
  }
  // vibha.replay.<case>: Investigate any case logs (src/practise/cases/investigate.tsx).
  const gone = [
    ...ACCOUNT_KEYS,
    ...all.filter((k) => k.startsWith(RECENT_PREFIX) || k.startsWith("vibha.replay.") || ACCOUNT_PREFIXES.some((p) => k.startsWith(p))),
  ];
  await AsyncStorage.multiRemove(gone).catch(() => undefined);
}

onRealSignOut(() => void clearAccountKeys());
