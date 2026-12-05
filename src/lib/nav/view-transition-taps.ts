/**
 * Taps during a page animation must still count.
 *
 * Page changes and the skeleton-to-page hand-over use the browser's View
 * Transitions (components/ds/motion.tsx). While one runs (about a third of a
 * second, right when the new page appears) the browser sends every tap to the
 * page root, so the button under the finger gets nothing and the student has
 * to tap again. Checked in Chromium with a phone profile: a tap during a
 * running transition reached nothing; with this fix it lands.
 *
 * The fix: a finger or mouse going down while a transition runs ends that
 * transition at once (the new page is already in place underneath), so the
 * tap goes to what is under it. A mouse click that the browser still sent to
 * the root is handed to the control under the pointer.
 *
 * Installed once from instrumentation-client.ts, before the app hydrates.
 */

type VT = { skipTransition: () => void; finished: Promise<unknown> };
type VTStart = { startViewTransition?: (...args: unknown[]) => VT };

const INTERACTIVE = 'a[href],button,[role="button"],[role="tab"],[role="option"],[role="menuitem"],[role="checkbox"],[role="radio"],[role="switch"],input,select,textarea,label,summary';
/** How long after an ended transition a stray root click is still handed on. */
const HAND_ON_MS = 800;

let installed = false;

export function installTapThroughViewTransitions(doc: Document = document, win: Window = window): boolean {
  const vt = doc as unknown as VTStart;
  if (installed || typeof vt.startViewTransition !== "function") return false;
  installed = true;
  const original = vt.startViewTransition.bind(doc);
  let active: VT | null = null;
  let skipped: { x: number; y: number; at: number } | null = null;

  vt.startViewTransition = (...args: unknown[]) => {
    const t = original(...args);
    active = t;
    const clear = () => {
      if (active === t) active = null;
    };
    // finished rejects when skipped or when the update fails: either way it is over.
    t.finished.then(clear, clear);
    return t;
  };

  win.addEventListener(
    "pointerdown",
    (e) => {
      if (!active) return;
      const t = active;
      active = null;
      try {
        t.skipTransition();
      } catch {
        /* already over */
      }
      skipped = { x: e.clientX, y: e.clientY, at: e.timeStamp };
    },
    true,
  );

  win.addEventListener(
    "click",
    (e) => {
      const s = skipped;
      if (!s) return;
      skipped = null;
      if (e.timeStamp - s.at > HAND_ON_MS) return;
      if (e.target !== doc.documentElement && e.target !== doc.body) return;
      const under = doc.elementFromPoint(e.clientX || s.x, e.clientY || s.y);
      const control = under?.closest<HTMLElement>(INTERACTIVE);
      if (!control || control.matches(":disabled")) return;
      e.preventDefault();
      e.stopPropagation();
      if (control.matches("input,select,textarea")) control.focus();
      control.click();
    },
    true,
  );
  return true;
}

/** Tests only. */
export function resetTapThroughViewTransitions() {
  installed = false;
}
