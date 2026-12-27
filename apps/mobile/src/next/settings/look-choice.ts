import { PixelRatio } from "react-native";

import { prefs } from "@/lib/storage";
import { createStore } from "@/lib/store";
import { lookStore } from "@/next/kit";

/** Text size and less movement of this phone's app. "phone": as the phone says. Kept on the phone, read before the first page. */
export type TextChoice = "phone" | "large" | "larger" | "largest";
export const TEXT: { id: TextChoice; word: string; scale: number | null }[] = [
  { id: "phone", word: "As the phone", scale: null },
  { id: "large", word: "Large", scale: 1.25 },
  { id: "larger", word: "Larger", scale: 1.5 },
  { id: "largest", word: "Largest", scale: 1.85 },
];
type Choice = { text: TextChoice; calm: boolean };
const KEY = "vibha.next.look.v1";
export const lookChoice = createStore<Choice>({ text: "phone", calm: false });

/** Never smaller than the phone's own size: someone who set it large there keeps it. */
export function scaleOf(text: TextChoice, phone = PixelRatio.getFontScale()): number | null {
  const s = TEXT.find((t) => t.id === text)?.scale ?? null;
  return s === null ? null : Math.max(s, phone || 1);
}
const lay = (c: Choice) => lookStore.set({ scale: scaleOf(c.text), calm: c.calm ? true : null });

export async function loadLookChoice(): Promise<void> {
  try {
    const raw = await prefs.get(KEY);
    if (!raw) return;
    const saved = JSON.parse(raw) as Partial<Choice>;
    const c: Choice = { text: TEXT.some((t) => t.id === saved.text) ? saved.text! : "phone", calm: saved.calm === true };
    lookChoice.set(c);
    lay(c);
  } catch {
    /* the phone's own size */
  }
}
export function chooseLook(c: Partial<Choice>): void {
  lookChoice.set(c);
  lay(lookChoice.get());
  void prefs.set(KEY, JSON.stringify(lookChoice.get())).catch(() => undefined);
}
