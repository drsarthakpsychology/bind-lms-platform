import { createStore } from "./store";

/** The nets that catch an error before it closes the app (see ./crash.tsx for the page they show). */
export type Crash = { message: string; detail: string; where: "render" | "global" | "promise" };

export const crashStore = createStore<{ crash: Crash | null }>({ crash: null });

export function describe(error: unknown, where: Crash["where"]): Crash {
  if (error instanceof Error) {
    const stack = (error.stack ?? "").split("\n").slice(0, 12).join("\n");
    return { message: `${error.name}: ${error.message}`, detail: stack, where };
  }
  let text = "";
  try {
    text = typeof error === "string" ? error : JSON.stringify(error);
  } catch {
    text = String(error);
  }
  return { message: text || "Unknown error", detail: "", where };
}

export function reportCrash(error: unknown, where: Crash["where"]): void {
  // Keep the first one: later errors are usually knock-on effects of it.
  if (crashStore.get().crash) return;
  crashStore.set({ crash: describe(error, where) });
}

/** A rejection worth stopping for: a bug in the app, not a failed request. */
export function isProgrammingError(e: unknown): boolean {
  return e instanceof TypeError || e instanceof ReferenceError || e instanceof RangeError || e instanceof SyntaxError;
}

type ErrorUtilsLike = { getGlobalHandler: () => (e: unknown, fatal?: boolean) => void; setGlobalHandler: (fn: (e: unknown, fatal?: boolean) => void) => void };
type HermesLike = { enablePromiseRejectionTracker?: (o: { allRejections: boolean; onUnhandled: (id: number, e: unknown) => void; onHandled: (id: number) => void }) => void };

let installed = false;

/** Call once, as early as possible (top of app/_layout.tsx). Safe on web and in tests. */
export function installCrashHandlers(g: { ErrorUtils?: ErrorUtilsLike; HermesInternal?: HermesLike } = globalThis as never): void {
  if (installed) return;
  installed = true;
  try {
    const eu = g.ErrorUtils;
    if (eu?.setGlobalHandler) {
      const previous = eu.getGlobalHandler?.();
      eu.setGlobalHandler((error, fatal) => {
        try {
          console.error("Caught by the crash net:", error);
        } catch {
          /* ignore */
        }
        reportCrash(error, "global");
        // In development keep the red screen; in a release build never hand a
        // fatal error on, because the default handler closes the app.
        if (__DEV__ && previous) previous(error, false);
      });
    }
  } catch {
    /* the net itself must never break start-up */
  }
  try {
    g.HermesInternal?.enablePromiseRejectionTracker?.({
      allRejections: true,
      onUnhandled: (_id, error) => {
        if (isProgrammingError(error)) reportCrash(error, "promise");
        else if (__DEV__) console.warn("Unhandled promise rejection:", error);
      },
      onHandled: () => undefined,
    });
  } catch {
    /* ignore */
  }
}

/** Test hook. */
export function resetCrashNet(): void {
  installed = false;
  crashStore.set({ crash: null });
}
