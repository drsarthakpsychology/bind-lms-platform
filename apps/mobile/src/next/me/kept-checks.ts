import { onRealSignOut } from "@/lib/real-sign-out";
import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";

/**
 * Results of self checks a student chose to keep. They stay on this phone alone: never sent, never in a saved
 * answer of the server, and gone when the student logs out.
 */
export type Kept = { id: string; at: string; label: string; score: string };
const KEY = "vibha.next.checks";
export const keptChecks = createStore<{ owner: string | null; list: Kept[] }>({ owner: null, list: [] });

export async function loadChecks(owner: string): Promise<void> {
  if (keptChecks.get().owner === owner) return;
  try {
    const v = JSON.parse((await prefs.get(KEY)) ?? "null") as { owner?: string; list?: Kept[] } | null;
    keptChecks.set({ owner, list: v?.owner === owner && Array.isArray(v.list) ? v.list.filter((x) => x && typeof x.id === "string" && typeof x.at === "string") : [] });
  } catch {
    keptChecks.set({ owner, list: [] });
  }
}
async function write(list: Kept[]): Promise<void> {
  const { owner } = keptChecks.get();
  if (!owner) return;
  keptChecks.set({ owner, list });
  await (list.length ? prefs.set(KEY, JSON.stringify({ owner, list })) : prefs.remove(KEY));
}
/** The newest first, at most 60. */
export const keepCheck = (k: Kept): Promise<void> => write([k, ...keptChecks.get().list].slice(0, 60));
export const forgetChecks = (id: string): Promise<void> => write(keptChecks.get().list.filter((x) => x.id !== id));

onRealSignOut(() => {
  keptChecks.set({ owner: null, list: [] });
  void prefs.remove(KEY).catch(() => undefined);
});
