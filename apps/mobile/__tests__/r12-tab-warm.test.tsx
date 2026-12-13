import { createTabWarmer, WARM_GAP_MS, WARM_QUIET_MS, WARM_START_MS } from "@/nav/tabs";

/** A clock, timers and idle turns the test drives by hand. */
function harness() {
  let t = 0;
  let timers: { at: number; fn: () => void }[] = [];
  let idles: (() => void)[] = [];
  return {
    now: () => t,
    later: (fn: () => void, ms: number) => {
      const job = { at: t + ms, fn };
      timers.push(job);
      return () => void (timers = timers.filter((j) => j !== job));
    },
    idle: (fn: () => void) => {
      idles.push(fn);
      return () => void (idles = idles.filter((f) => f !== fn));
    },
    /** Move the clock on, running timers as they come due, and every idle turn after each. */
    run(ms: number) {
      const end = t + ms;
      for (;;) {
        const due = timers.filter((j) => j.at <= end).sort((a, b) => a.at - b.at)[0];
        if (!due) break;
        timers = timers.filter((j) => j !== due);
        t = due.at;
        due.fn();
        const now = idles.splice(0);
        now.forEach((f) => f());
      }
      t = end;
    },
  };
}

describe("tab warm-up", () => {
  it("warms one tab per quiet turn, in order, never all at once", () => {
    const h = harness();
    const warmed: [string, number][] = [];
    createTabWarmer({ names: ["learn", "practise", "me"], warm: (n) => warmed.push([n, h.now()]), now: h.now, later: h.later, idle: h.idle });
    h.run(WARM_START_MS - 1);
    expect(warmed).toEqual([]);
    h.run(1);
    expect(warmed).toEqual([["learn", WARM_START_MS]]);
    h.run(WARM_GAP_MS);
    expect(warmed.map((w) => w[0])).toEqual(["learn", "practise"]);
    h.run(WARM_GAP_MS * 5);
    expect(warmed.map((w) => w[0])).toEqual(["learn", "practise", "me"]);
    // One at a time: no two in the same moment.
    expect(new Set(warmed.map((w) => w[1])).size).toBe(3);
  });

  it("pauses while a finger is down, and waits a quiet moment after it lifts", () => {
    const h = harness();
    const warmed: string[] = [];
    const w = createTabWarmer({ names: ["learn", "me"], warm: (n) => warmed.push(n), now: h.now, later: h.later, idle: h.idle });
    h.run(WARM_START_MS - 100);
    w.touchStart();
    h.run(3000);
    expect(warmed).toEqual([]);
    w.touchEnd();
    h.run(WARM_QUIET_MS - 1);
    expect(warmed).toEqual([]);
    h.run(1);
    expect(warmed).toEqual(["learn"]);
  });

  it("skips a turn after a screen change (the tapped screen draws first)", () => {
    const h = harness();
    const warmed: string[] = [];
    const w = createTabWarmer({ names: ["learn", "me"], warm: (n) => warmed.push(n), now: h.now, later: h.later, idle: h.idle });
    h.run(WARM_START_MS);
    expect(warmed).toEqual(["learn"]);
    w.activity();
    h.run(WARM_GAP_MS);
    expect(warmed).toEqual(["learn"]);
    h.run(WARM_QUIET_MS);
    expect(warmed).toEqual(["learn", "me"]);
  });

  it("stops when the tabs go away", () => {
    const h = harness();
    const warmed: string[] = [];
    const w = createTabWarmer({ names: ["learn"], warm: (n) => warmed.push(n), now: h.now, later: h.later, idle: h.idle });
    w.stop();
    h.run(10_000);
    expect(warmed).toEqual([]);
  });
});
