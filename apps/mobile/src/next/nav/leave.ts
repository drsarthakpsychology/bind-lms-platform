/** The page in front has words that would be lost: its question, asked by the arrow of the title instead of going back. */
let asks: (() => void)[] = [];
export const leaveGuard = {
  set(ask: () => void): () => void {
    asks.push(ask);
    return () => void (asks = asks.filter((x) => x !== ask));
  },
  /** True when a question stands now, so nobody goes back yet. */
  ask(): boolean {
    const last = asks[asks.length - 1];
    last?.();
    return !!last;
  },
};
