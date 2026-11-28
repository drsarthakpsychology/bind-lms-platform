import { latestOnly } from "@/practise/games/latest";

describe("duel polls never put the match back (app-9)", () => {
  it("of two calls in flight, the older answer arriving last is ignored", async () => {
    const order = latestOnly();
    const shown: string[] = [];
    const call = (label: string, ms: number) => {
      const n = order.next();
      return new Promise<void>((r) =>
        setTimeout(() => {
          if (order.take(n)) shown.push(label);
          r();
        }, ms),
      );
    };
    // The first poll is slow; the second (newer) one answers first.
    await Promise.all([call("round 1", 30), call("round 2", 5)]);
    expect(shown).toEqual(["round 2"]);
  });

  it("answers in order are all used", () => {
    const order = latestOnly();
    const a = order.next();
    expect(order.take(a)).toBe(true);
    const b = order.next();
    expect(order.take(b)).toBe(true);
    expect(order.take(a)).toBe(false);
  });
});
