"use client";

import * as React from "react";

const LOST = { ok: false as const, code: "server_error" as const, error: "Could not reach the server. Check your internet, then try again." };

/** The same action, but a dropped connection answers in words. Without it the button stays grey for ever. */
export function calm<F>(fn: F): F {
  if (typeof fn !== "function") return fn;
  return (async (...a: unknown[]) => {
    try {
      return await (fn as (...x: unknown[]) => Promise<unknown>)(...a);
    } catch {
      return LOST;
    }
  }) as F;
}

/** A whole set of actions, made calm. */
export function useCalm<A extends object>(actions: A): A {
  return React.useMemo(() => Object.fromEntries(Object.entries(actions).map(([k, v]) => [k, calm(v)])) as A, [actions]);
}
