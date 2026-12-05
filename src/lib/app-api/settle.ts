/**
 * Await several steps that run at the same time, but fail the way the old
 * one-after-another code did: the error of the first step in the list wins,
 * whichever finished first. Every step runs to the end (nothing is left
 * unhandled).
 */
export async function inOrder<const T extends readonly unknown[]>(steps: T): Promise<{ -readonly [K in keyof T]: Awaited<T[K]> }> {
  const done = await Promise.allSettled(steps);
  for (const d of done) if (d.status === "rejected") throw d.reason;
  return done.map((d) => (d as PromiseFulfilledResult<unknown>).value) as { -readonly [K in keyof T]: Awaited<T[K]> };
}
