import { clearDraft, readDraft, writeDraft } from "./store";

/**
 * What somebody was writing when the website closed for repairs. Most forms keep nothing by themselves (tell the
 * admin, a change of day, a team message), and the closed page takes their place. The words stay in this browser only,
 * under this person's own id, until they put them away, log out, or a week is over.
 */
export type KeptWords = { id: string; label: string; text: string; at: number };
const key = (owner: string) => `kept:${owner}`;
const PREFIX = "vibha-draft:kept:";
export const KEPT_EVENT = "vibha-kept-words";

const TEXT = /^(text|search|url|email|tel|)$/;
const labelOf = (el: HTMLElement): string => {
  const own = el.getAttribute("aria-label") ?? (el as HTMLInputElement).labels?.[0]?.textContent ?? el.getAttribute("placeholder") ?? "";
  return own.replace(/\s+/g, " ").trim().slice(0, 80);
};
const wordsIn = (el: HTMLElement): string => {
  if (el instanceof HTMLTextAreaElement) return el.value;
  // Never a password, a code, or what the browser fills in for a card.
  if (el instanceof HTMLInputElement) return TEXT.test(el.type) && !/password|one-time-code|^cc-/.test(el.autocomplete) ? el.value : "";
  return el.isContentEditable || el.getAttribute("contenteditable") ? (el.textContent ?? "") : "";
};

export const readKept = (owner: string): KeptWords[] => readDraft<{ list: KeptWords[] }>(key(owner))?.list ?? [];
const save = (owner: string, list: KeptWords[]) => {
  if (list.length) writeDraft(key(owner), { list });
  else clearDraft(key(owner));
  window.dispatchEvent(new Event(KEPT_EVENT));
};
/** Keeps what was typed in these fields and still stands there. A field that was sent is empty or gone. */
export function keepWords(owner: string, fields: Iterable<HTMLElement>, now = Date.now()): void {
  const found: KeptWords[] = [];
  for (const el of fields) {
    const text = el.isConnected ? wordsIn(el).trim() : "";
    if (text.length > 1) found.push({ id: `${now}-${found.length}`, label: labelOf(el), text: text.slice(0, 20_000), at: now });
  }
  if (!found.length) return;
  const old = readKept(owner).filter((o) => !found.some((f) => f.text === o.text));
  save(owner, [...found, ...old].slice(0, 12));
}
export const dropKept = (owner: string, id: string): void => save(owner, readKept(owner).filter((x) => x.id !== id));
/** Log out: nothing of anybody stays for whoever comes next. */
export function clearKept(): void {
  try {
    const store = window.localStorage;
    for (const k of Array.from({ length: store.length }, (_, i) => store.key(i))) if (k?.startsWith(PREFIX)) store.removeItem(k);
    window.dispatchEvent(new Event(KEPT_EVENT));
  } catch {
    /* nothing kept */
  }
}
