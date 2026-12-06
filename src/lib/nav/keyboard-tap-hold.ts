/**
 * The first tap on a button while typing must count (phones).
 *
 * While a text field has focus, globals.css hides the bottom tab bar, thumb
 * bars, sticky actions and `kb-hide` bars (the keyboard takes the space).
 * Tapping a button takes focus out of the field, the bars come back and the
 * page moves before the tap finishes, so the tap lands on something else
 * (often the tab bar that just reappeared) and the student has to tap again.
 *
 * The fix: when a finger or mouse goes down outside the focused field, keep
 * the "typing" layout (`data-kb-hold` on <html>) until shortly after the tap
 * ends, so the button stays where it was until its click has fired. A `kb-hide`
 * bar that held the field stays shown (`data-kb-keep`), as it was while typing.
 * The hold always ends: shortly after the finger lifts, when a text field
 * takes focus again, or after a hard limit if the lift never arrives.
 *
 * Installed once from instrumentation-client.ts, before the app hydrates.
 */

/** Same fields as the typing rule in globals.css. */
export const TEXT_FIELD =
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="file"]), textarea, [contenteditable="true"]';
/** How long the typing layout stays after the finger lifts (click follows the lift). */
export const HOLD_AFTER_UP_MS = 350;
/** Hard limit from the press, in case the lift never arrives. */
export const HOLD_MAX_MS = 1500;

const HOLD_ATTR = "data-kb-hold";
const KEEP_ATTR = "data-kb-keep";

let installed = false;

export function installKeyboardTapHold(doc: Document = document, win: Window = window): boolean {
  if (installed) return false;
  installed = true;
  const root = doc.documentElement;
  let kept: Element | null = null;
  let upTimer: ReturnType<typeof setTimeout> | undefined;
  let maxTimer: ReturnType<typeof setTimeout> | undefined;

  const clear = () => {
    clearTimeout(upTimer);
    clearTimeout(maxTimer);
    upTimer = maxTimer = undefined;
    root.removeAttribute(HOLD_ATTR);
    kept?.removeAttribute(KEEP_ATTR);
    kept = null;
  };

  win.addEventListener(
    "pointerdown",
    (e) => {
      const field = doc.activeElement;
      if (!field || !field.matches(TEXT_FIELD)) return;
      const target = e.target as Node | null;
      // A press inside the field itself keeps its focus: nothing moves.
      if (target && field.contains(target)) return;
      clear();
      root.setAttribute(HOLD_ATTR, "");
      kept = field.closest(".kb-hide");
      kept?.setAttribute(KEEP_ATTR, "");
      maxTimer = setTimeout(clear, HOLD_MAX_MS);
    },
    true,
  );

  const release = () => {
    if (!root.hasAttribute(HOLD_ATTR)) return;
    clearTimeout(upTimer);
    upTimer = setTimeout(clear, HOLD_AFTER_UP_MS);
  };
  win.addEventListener("pointerup", release, true);
  win.addEventListener("pointercancel", release, true);

  // Tapping from one field to the next: the new focus keeps the typing layout.
  doc.addEventListener(
    "focusin",
    (e) => {
      if (root.hasAttribute(HOLD_ATTR) && (e.target as Element | null)?.matches?.(TEXT_FIELD)) clear();
    },
    true,
  );
  return true;
}

/** Tests only. */
export function resetKeyboardTapHold() {
  installed = false;
}
