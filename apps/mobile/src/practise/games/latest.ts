/**
 * For a game polled once a second: each call gets a number, and only an answer newer than
 * the last one shown is used. On a slow line the polls piled up and an older answer arriving
 * late put the match back a round (a closed round reopened, the clock jumped back).
 */
export function latestOnly() {
  let sent = 0;
  let shown = 0;
  return {
    /** Number this call. */
    next: () => ++sent,
    /** True (once) when answer `n` is newer than every answer used so far. */
    take: (n: number) => {
      if (n <= shown) return false;
      shown = n;
      return true;
    },
  };
}
