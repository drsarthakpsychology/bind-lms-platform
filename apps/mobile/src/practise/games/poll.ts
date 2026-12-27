import * as React from "react";
import { AppState } from "react-native";

/** Turns a typed code into the website's form (normaliseCode: letters and digits, upper case). */
export const normaliseCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);

/**
 * Poll `load` every `ms` while `on` and the app is in front; once at once.
 * The result is handed to `apply` from the timer, never during render.
 */
export function usePoll<T>(on: boolean, ms: number, load: () => Promise<T>, apply: (v: T) => void): { /** Two or more polls in a row have failed: the line is down, the view on screen may be old. */ down: boolean } {
  const ref = React.useRef({ load, apply });
  const [down, setDown] = React.useState(false);
  React.useEffect(() => {
    ref.current = { load, apply };
  });
  React.useEffect(() => {
    if (!on) return;
    let alive = true;
    let busy = false;
    let misses = 0;
    const tick = () => {
      if (busy || AppState.currentState === "background") return;
      busy = true;
      ref.current
        .load()
        .then((v) => {
          if (!alive) return;
          misses = 0;
          setDown(false);
          ref.current.apply(v);
        })
        .catch(() => {
          misses += 1;
          if (alive && misses >= 2) setDown(true);
        })
        .finally(() => {
          busy = false;
        });
    };
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, ms);
    const sub = AppState.addEventListener("change", (s) => s === "active" && tick());
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(id);
      sub.remove();
    };
  }, [on, ms]);
  return { down };
}
