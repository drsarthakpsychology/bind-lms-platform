// @vitest-environment jsdom
/** Closing a test halfway and coming back: same question, same answers, same option order, until it is finished or started again. */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Mcq } from "@/lib/study/types";
import { emptyState, type LearnState } from "@/lib/learn/engine";

beforeAll(() => {
  window.matchMedia = ((q: string) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = () => {};
});
beforeEach(() => {
  vi.useFakeTimers();
});
afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.useRealTimers();
});

const full: Mcq[] = ["Alpha", "Bravo", "Charlie", "Delta"].map((q) => ({ q: `${q} question?`, options: ["red", "green", "blue", "pink"], answer: 1, why: "because" }));

/** A page load: everything held in memory is gone, only the browser's storage (and the server's copy) is left. */
async function load(server: Partial<LearnState> = {}, owner = "u1") {
  cleanup();
  vi.resetModules();
  const hist = await import("@/lib/history/client");
  hist.setHistoryTransport({ load: async () => ({ owner: null, rows: [] }), record: async () => ({}) });
  const store = await import("@/lib/learn/store");
  const save = vi.fn(async (_s: LearnState) => ({ ok: true }));
  store.initLearnStore({ ...emptyState(), ...server, owner } as never, save);
  const { TestRunner } = await import("./interactive");
  const { CheckpointView } = await import("./checkpoint");
  const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(1)));
  return {
    store,
    save,
    test: async () => {
      render(<TestRunner items={full} moduleId="mod" />);
      await settle();
    },
    checkpoint: async (recall: { q: string; a: string }[] = []) => {
      render(
        <CheckpointView moduleId="mod" moduleNum={1} moduleTitle="Mod" n={1} cpKey="mod~cp1" covers={["One"]} mcq={full} recall={recall} then="/x" serverState={{ ...emptyState(), ...server, owner } as never} save={save} grade={async (_m, _n, picks) => ({ ok: true, kept: true, right: 0, total: Object.keys(picks).length, review: [] })} />,
      );
      await settle();
    },
  };
}
const click = (name: RegExp | string) => fireEvent.click(screen.getByRole("button", { name }));
const pick = (name: string) => fireEvent.click(screen.getByRole("radio", { name: new RegExp(name) }));
const question = () => screen.getByText(/question\?$/).textContent;
const order = () => screen.getAllByRole("radio").map((r) => r.textContent);
const checked = () => screen.getAllByRole("radio").filter((r) => r.getAttribute("aria-checked") === "true").map((r) => r.textContent);

describe("module test", () => {
  it("comes back to the same question, answers and option order after the page is closed", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    click(/Next/);
    pick("red");
    const was = { q: question(), order: order(), checked: checked() };
    await (await load()).test();
    expect(screen.getByText(/back where you stopped/)).toBeInTheDocument();
    expect({ q: question(), order: order(), checked: checked() }).toEqual(was);
    click(/Back/);
    expect(checked()[0]).toMatch(/blue/);
  });

  it("a phone that dies offline keeps it, and the answers go to the server at the next open", async () => {
    const a = await load();
    await a.test();
    click(/Start/);
    pick("blue");
    expect(a.save).not.toHaveBeenCalled();
    const b = await load();
    await b.test();
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(b.save).toHaveBeenCalledTimes(1);
    expect(b.save.mock.calls[0]![0].study.open!.mod!.p.filter((x) => x >= 0)).toEqual([2]);
  });

  it("answers wait a few seconds for one save, and go at once when the page is left", async () => {
    const a = await load();
    await a.test();
    click(/Start/);
    pick("blue");
    click(/Next/);
    pick("red");
    await act(async () => void (await vi.advanceTimersByTimeAsync(5000)));
    expect(a.save).not.toHaveBeenCalled();
    window.dispatchEvent(new Event("pagehide"));
    expect(a.save).toHaveBeenCalledTimes(1);
  });

  it("another device carries on from the server's copy", async () => {
    const a = await load();
    await a.test();
    click(/Start/);
    pick("blue");
    click(/Next/);
    const was = { q: question(), order: order() };
    const study = a.store.getLearnState()!.study;
    window.localStorage.clear();
    await (await load({ study })).test();
    expect({ q: question(), order: order() }).toEqual(was);
  });

  it("finished on another device: this one starts fresh", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    await (await load({ xp: 5, study: { ...emptyState().study, tests: { mod: { best: 3, total: 4, day: "2026-12-23", tries: 1 } } } })).test();
    expect(screen.queryByText(/question\?$/)).toBeNull();
    expect(screen.getByRole("button", { name: /Start/ })).toBeInTheDocument();
  });

  it("Start again clears it for good, and finishing does too", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    await (await load()).test();
    click(/Start again/);
    expect(screen.getByText("1 of 4")).toBeInTheDocument();
    expect(checked()).toEqual([]);
    await (await load()).test();
    expect(screen.queryByText(/back where you stopped/)).toBeNull();
    click(/Start/);
    for (let k = 0; k < 4; k++) {
      pick("green");
      if (k < 3) click(/Next/);
    }
    click("Submit");
    expect(screen.getByText("4 / 4")).toBeInTheDocument();
    click(/Try again/);
    expect(checked()).toEqual([]);
    await (await load()).test();
    expect(screen.queryByText(/question\?$/)).toBeNull();
  });

  it("Start again, left before answering, then answered and left: the new answers are there, also over the server's copy", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    await (await load()).test();
    click(/Start again/);
    const c = await load();
    const cleared = c.store.getLearnState()!.study;
    await c.test();
    click(/Start/);
    pick("pink");
    click(/Next/);
    pick("red");
    const was = { q: question(), order: order(), checked: checked() };
    await (await load({ study: cleared })).test();
    expect({ q: question(), order: order(), checked: checked() }).toEqual(was);
    // Started again once more, it stays cleared against that older copy too.
    click(/Start again/);
    await (await load({ study: cleared })).test();
    expect(screen.queryByText(/question\?$/)).toBeNull();
  });

  it("options edited since: that pick is gone, the others stay", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    click(/Next/);
    pick("red");
    const second = question();
    const m = full.find((x) => x.q === second)!;
    const old = m.options;
    m.options = ["green", "red", "blue", "pink"];
    try {
      await (await load()).test();
      expect(question()).toBe(second);
      expect(checked()).toEqual([]);
      click(/Back/);
      expect(checked()[0]).toMatch(/blue/);
    } finally {
      m.options = old;
    }
  });

  it("the next student on the same computer never sees it", async () => {
    await (await load()).test();
    click(/Start/);
    pick("blue");
    await (await load({}, "u2")).test();
    expect(screen.queryByText(/question\?$/)).toBeNull();
  });
});

describe("checkpoint", () => {
  it("comes back to the same round and question, then to the same card", async () => {
    await (await load()).checkpoint([{ q: "Say one", a: "1" }, { q: "Say two", a: "2" }]);
    click(/Start/);
    pick("blue");
    click(/Next/);
    pick("pink");
    const was = { q: question(), order: order(), checked: checked() };
    await (await load()).checkpoint([{ q: "Say one", a: "1" }, { q: "Say two", a: "2" }]);
    expect({ q: question(), order: order(), checked: checked() }).toEqual(was);
    for (;;) {
      if (!checked().length) pick("red");
      if (screen.queryByRole("button", { name: "Submit" })) break;
      click(/Next/);
    }
    await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Submit" })));
    click(/Now say it out loud/);
    click(/Show/);
    fireEvent.click(screen.getAllByRole("button").at(-1)!);
    expect(screen.getByText("Say two")).toBeInTheDocument();
    await (await load()).checkpoint([{ q: "Say one", a: "1" }, { q: "Say two", a: "2" }]);
    expect(screen.getByText("Say two")).toBeInTheDocument();
  });
});
