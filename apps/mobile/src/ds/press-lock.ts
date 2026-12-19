import * as React from "react";

/** How long one press holds the next one off when nothing visibly started (no `busy`, no promise). */
export const LOCK_MS = 500;
/** A button that became another action sooner than this after the press keeps its hold (a double tap's second tap comes within about this long). */
export const SWAP_HOLD_MS = 250;
/** The longest a lock is ever held: an action that never reports back must not leave a button dead. */
export const LOCK_CAP_MS = 20_000;

const isThenable = (v: unknown): v is PromiseLike<unknown> => !!v && typeof (v as { then?: unknown }).then === "function";

/**
 * One press, one action. A button that sends something takes a press and
 * then refuses the next one until that action has settled:
 *
 *  - the action returned its promise (`onPress={() => send()}`): until it
 *    resolves or rejects. A redraw for any other reason (a query update, a
 *    toast) does NOT release it. This is the sure way, and what a handler
 *    that sets `busy` only after an await needs;
 *  - the caller shows `busy`: until `busy` has come on and gone off again;
 *  - the action returned nothing: until the button draws again (it is then
 *    busy, or the step is done and the same button is the next step's: a
 *    quick run of taps on "Next" is never lost), or LOCK_MS when nothing
 *    redraws.
 *
 * An action that waited on something outside (the server) holds the button
 * for at least LOCK_MS from the press, even when the answer came sooner: on
 * a fast connection a reply can beat the second tap of a double tap. An
 * action that was over in the same moment (a form that only showed an error,
 * a step with no wait) holds nothing back. That hold belongs to the action,
 * not to the place on screen: when the same button becomes another action
 * (`action`, its label: Start is now Check, Check is now Next) the hold for
 * the finished one ends, so the first tap on the new one counts. The one
 * exception: the change came within SWAP_HOLD_MS of the press. Then the hold
 * stays to the end of LOCK_MS, so a double tap cannot skip what Check showed.
 *
 * It never outlives LOCK_CAP_MS, lets go at once if the action throws, and
 * is dropped when the button leaves the screen.
 */
export function usePressLock(busy: boolean | undefined, /** What the button does now (its label). A finished action never holds back a different one. */ action?: string) {
  const locked = React.useRef(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const sawBusy = React.useRef(false);
  const waiting = React.useRef(false);
  /** Holding out the rest of LOCK_MS after a real send: a redraw must not end it. */
  const held = React.useRef(false);
  const turn = React.useRef(0);
  const busyNow = React.useRef(!!busy);
  const pressedAt = React.useRef(0);
  const release = React.useCallback(() => {
    locked.current = false;
    held.current = false;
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
        if (ms < LOCK_CAP_MS && (busyNow.current || waiting.current)) timer.current = setTimeout(release, LOCK_CAP_MS);
        else release();
      }, ms);
    },
    [release],
  );
  // The action is over. It waited on something outside: hold for the rest of LOCK_MS from the press.
  const finish = React.useCallback(() => {
    const left = LOCK_MS - (Date.now() - pressedAt.current);
    if (left <= 0 || left > LOCK_MS) return release();
    sawBusy.current = false;
    waiting.current = false;
    held.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(release, left);
  }, [release]);
  React.useEffect(() => {
    busyNow.current = !!busy;
    if (!locked.current) return;
    if (busy) {
      sawBusy.current = true;
      arm(LOCK_CAP_MS);
    } else if (sawBusy.current && !waiting.current) finish();
  }, [busy, arm, release, finish]);
  const lastAction = React.useRef(action);
  React.useEffect(() => {
    if (lastAction.current === action) return;
    lastAction.current = action;
    // Still running (a promise out, `busy` drawn): the lock stays. Only the after-hold ends, and
    // only when the change came a moment after the press. A change this soon (a fast reply
    // turned Check into Next) may be beating the second tap of a double tap: that tap must not
    // land on the new action and skip past the answer. The hold then runs out by itself.
    if (held.current && Date.now() - pressedAt.current >= SWAP_HOLD_MS) release();
  }, [action, release]);
  // No promise to wait for and no `busy` seen: the next draw of the button ends the press.
  React.useEffect(() => {
    if (locked.current && !waiting.current && !busy && !sawBusy.current && !held.current) release();
  });
  React.useEffect(() => release, [release]);
  /**
   * Run the action unless one is still going. Returns false when the press was dropped.
   * `hold` false: lock only for as long as a returned promise takes (a plain button with no `busy`).
   */
  const guard = React.useCallback(
    (run: () => unknown, hold = true): boolean => {
      if (locked.current) return false;
      const mine = ++turn.current;
      pressedAt.current = Date.now();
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
        // Over before anything else could happen: nothing was waited for (a form error, a local step).
        let sameMoment = true;
        setTimeout(() => (sameMoment = false), 0);
        const settle = () => {
          if (turn.current !== mine || !locked.current) return;
          waiting.current = false;
          // `busy` still drawn: its going off ends it. Otherwise the action is over now.
          if (busyNow.current) sawBusy.current = true;
          else if (sameMoment && !sawBusy.current) release();
          else finish();
        };
        out.then(settle, settle);
      }
      return true;
    },
    [arm, release, finish],
  );
  return { guard, release, isLocked: () => locked.current };
}
