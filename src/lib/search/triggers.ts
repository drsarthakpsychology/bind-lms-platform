/**
 * The keys that open search, shared by the light host (which listens until
 * the search code has loaded) and the search itself, so both read a key the
 * same way. ⌘K / Ctrl+K toggles; "/" opens, but never while typing.
 */

export const OPEN_SEARCH_EVENT = "plms:open-search";

/** True when the key press lands in a text box (so "/" is a character, not a shortcut). */
export function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  if (!el || typeof el !== "object") return false;
  return Boolean(el.isContentEditable) || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName ?? "");
}

/** A list on this page has its own search box, and "/" goes there (list-finder.tsx). ⌘K still opens the big search. */
function listTakesSlash(): boolean {
  if (typeof document === "undefined") return false;
  return [...document.querySelectorAll<HTMLInputElement>("[data-list-finder] input")].some((el) => !el.disabled && !el.closest("[hidden], [inert]"));
}

export function searchKey(e: Pick<KeyboardEvent, "key" | "metaKey" | "ctrlKey" | "altKey" | "target">): "toggle" | "open" | null {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") return "toggle";
  if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey && !isTypingTarget(e.target) && !listTakesSlash()) return "open";
  return null;
}
