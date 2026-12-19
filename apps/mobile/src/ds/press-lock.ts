import * as React from "react";

/** How long one press holds the next one off when nothing visibly started (no `busy`, no promise). */
export const LOCK_MS = 500;
/** The longest a lock is ever held: an action that never reports back must not leave a button dead. */
export const LOCK_CAP_MS = 20_000;

const isThenable = (v: unknown): v is PromiseLike<unknown> => !!v && typeof (v as { then?: unknown }).then === "function";

/**
 * One press, one action. A button that sends something takes a press and
 * then refuses the next one until that action has really settled:
 *
 *  - the action returned a promise: until it resolves or rejects;
 *  - the caller shows `busy`: until `busy` has come on and gone off again;
 *  - neither within LOCK_MS: the lock lets go (the press changed nothing,
 *    for example a form that only showed an error).
 *
 * A redraw for any other reason (a query update, a toast) does NOT release
 * it: that used to let a quick second tap post twice when `busy` was set
 * after an await. It never outlives LOCK_CAP_MS, lets go at once if the
 * action throws, and is dropped when the button leaves the screen.
 */
export function usePressLock(busy: boolean | undefined) {
  const locked = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const sawBusy = React.useRef(false);
  const waiting = React.useRef(false);
  const turn = React.useRef(0);
  const busyNow = React.useRef(!!busy);
  const release = React.useCallback(() => {
    locked.current = false;
    sawBusy.current = false;
    waiting.current = false;
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);
  const arm = React.useCallback(
    (ms: number) => {
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        timer.current = null;
        // Still visibly working at the short limit: keep holding, up to the cap.
        if (ms < LOCK_CAP_MS && (busyNow.current || waiting.current)) return arm(LOCK_CAP_MS);
        release();
      }, ms);
    },
    [release],
  );
  React.useEffect(() => {
    busyNow.current = !!busy;
    if (!locked.current) return;
    if (busy) {
      sawBusy.current = true;
      arm(LOCK_CAP_MS);
    } else if (sawBusy.current && !waiting.current) release();
  }, [busy, arm, release]);
  React.useEffect(() => release, [release]);
  /**
   * Run the action unless one is still going. Returns false when the press was dropped.
   * `hold` false: lock only for as long as a returned promise takes (a plain button with no `busy`).
   */
  const guard = React.useCallback(
    (run: () => unknown, hold = true): boolean => {
      if (locked.current) return false;
      const mine = ++turn.current;
      if (hold) {
        locked.current = true;
        sawBusy.current = busyNow.current;
        arm(LOCK_MS);
      }
      let out: unknown;
      try {
        out = run();
      } catch (e) {
        release();
        throw e;
      }
      if (isThenable(out)) {
        locked.current = true;
        waiting.current = true;
        arm(LOCK_CAP_MS);
        const settle = () => {
          if (turn.current !== mine || !locked.current) return;
          waiting.current = false;
          // `busy` still drawn: its going off releases. Otherwise the action is over now.
          if (!busyNow.current) release();
          else sawBusy.current = true;
        };
        out.then(settle, settle);
      }
      return true;
    },
    [arm, release],
  );
  return { guard, release, isLocked: () => locked.current };
}
