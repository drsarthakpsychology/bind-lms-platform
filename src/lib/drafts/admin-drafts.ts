/**
 * Drafts of the admin's own writing (use-draft.ts, keys that begin "admin-").
 * They can hold words about a student, so each is stored with its time and is
 * forgotten 14 days after the last change, and all of them at log out
 * (components/live/kept-words.tsx). `base` is what the words belong to: the
 * saved text they started from, or the people an email is for.
 */
const PREFIX = "draft:admin-";
const KEEP_MS = 14 * 24 * 60 * 60 * 1000;

export type AdminDraft = { text: string; at: number; base: string };

export const isAdminDraft = (key: string) => key.startsWith("admin-");

export const packDraft = (text: string, base: string, now = Date.now()) => JSON.stringify({ text, at: now, base } satisfies AdminDraft);

/** The stored draft while it may still stay, else null. */
export function unpackDraft(raw: string | null, now = Date.now()): AdminDraft | null {
  try {
    const d = JSON.parse(raw ?? "null") as Partial<AdminDraft> | null;
    return d && typeof d.text === "string" && typeof d.at === "number" && typeof d.base === "string" && now - d.at < KEEP_MS ? { text: d.text, at: d.at, base: d.base } : null;
  } catch {
    return null;
  }
}

function drop(which: (raw: string | null) => boolean) {
  try {
    const store = window.localStorage;
    for (const k of Array.from({ length: store.length }, (_, i) => store.key(i))) if (k?.startsWith(PREFIX) && which(store.getItem(k))) store.removeItem(k);
  } catch {
    /* storage is blocked: nothing kept */
  }
}

/** Drafts past their time go, also those of items nobody opens again. */
export const dropOldAdminDrafts = (now = Date.now()) => drop((raw) => !unpackDraft(raw, now));
/** Log out: every admin draft on this device goes. */
export const clearAdminDrafts = () => drop(() => true);
