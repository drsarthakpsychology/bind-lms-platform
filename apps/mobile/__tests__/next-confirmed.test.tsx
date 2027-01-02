jest.mock("@/next/connections", () => ({ changed: jest.fn() }));
import { queryClient } from "@/api/queries";
import { ApiFailure } from "@/api/errors";
import { toastStore } from "@/lib/toast";
import { changed } from "@/next/connections";
import { underWord } from "@/next/kit/undo-bar";
import { resetLayers } from "@/next/overlay";
import { flip } from "@/next/settings/flip";
import { askStore, confirmed, later, takeBack, undoStore, type Waiting } from "@/next/undo";

const flush = async () => {
  for (let i = 0; i < 12; i++) await Promise.resolve();
};
beforeEach(() => {
  undoStore.set({ list: [] });
  askStore.set({ q: null });
  toastStore.set({ text: null });
  resetLayers();
  queryClient.clear();
  (changed as jest.Mock).mockClear();
});
afterAll(() => queryClient.clear());

describe("what asks first", () => {
  const ask = { title: "Riya has not paid?", yes: "Mark not paid" };
  test("nothing is sent before the yes, and nothing is said before the answer", async () => {
    let done: () => void = () => undefined;
    const run = jest.fn(() => new Promise<void>((r) => (done = r)));
    const p = confirmed({ policy: "enquiry.paid", word: "Riya: not paid", ask, run, changes: "enquiry.change" });
    expect(run).not.toHaveBeenCalled();
    const yes = askStore.get().q!.yesDo();
    await flush();
    expect(run).toHaveBeenCalledTimes(1);
    expect(toastStore.get().text).toBeNull();
    done();
    expect(await yes).toBe(true);
    expect(await p).toBe(true);
    expect(toastStore.get().text).toBe("Riya: not paid");
    expect(changed).toHaveBeenCalledWith("enquiry.change");
    expect(askStore.get().q).toBeNull();
  });
  test("no: nothing happens. The server says no: the question stays and the reason is said", async () => {
    const run = jest.fn(() => Promise.reject(new ApiFailure("conflict", "Changed by someone else just now.", 409)));
    const p = confirmed({ policy: "enquiry.paid", word: "x", ask, run });
    expect(await askStore.get().q!.yesDo()).toBe(false);
    expect(toastStore.get().text).toBe("Changed by someone else just now.");
    expect(askStore.get().q).not.toBeNull();
    askStore.get().q!.end();
    expect(await p).toBe(false);
  });
  test("a second tap while it works is the same tap", async () => {
    const run = jest.fn(async () => undefined);
    await Promise.all([confirmed({ policy: "batch.reopen", word: "Runs again", run }), confirmed({ policy: "batch.reopen", word: "Runs again", run })]);
    expect(run).toHaveBeenCalledTimes(1);
  });
});

describe("small things", () => {
  test("go at once without an Undo bar; the word comes with the answer", async () => {
    let done: () => void = () => undefined;
    const show = jest.fn();
    later({ policy: "call.done", word: "Call done", show, run: () => new Promise<void>((r) => (done = r)) });
    expect(show).toHaveBeenCalledTimes(1);
    expect(undoStore.get().list).toHaveLength(0);
    expect(toastStore.get().text).toBeNull();
    done();
    await flush();
    expect(toastStore.get().text).toBe("Call done");
  });
  test("a fault puts the screen back", async () => {
    const back = jest.fn();
    later({ policy: "call.done", word: "Call done", back, show: () => undefined, run: () => Promise.reject(new Error("no")) });
    await flush();
    expect(back).toHaveBeenCalledTimes(1);
    expect(toastStore.get().text).toContain("Call done did not go through.");
  });
  test("a switch pressed twice: sent in order, and the last press stands", async () => {
    const sent: boolean[] = [];
    const ends: (() => void)[] = [];
    const press = (to: boolean) => flip({ key: "k", from: !to, to, word: "w", run: () => (sent.push(to), new Promise<void>((r) => ends.push(r))), keep: () => undefined });
    press(true);
    press(false);
    await flush();
    expect(sent).toEqual([true]);
    ends[0]!();
    await flush();
    expect(sent).toEqual([true, false]);
  });
});

describe("a list fetched again in the waiting time", () => {
  type L = { id: string; state: string; n: number }[];
  const key = ["next", "undo-test"];
  const fetchAs = (v: L) => queryClient.fetchQuery({ queryKey: key, queryFn: async () => v, staleTime: 0 });
  const mark = (id: string) => {
    let back = () => {};
    return later({
      policy: "session.mark",
      word: id,
      show: () => {
        const was = queryClient.getQueryData<L>(key)!;
        queryClient.setQueryData<L>(key, was.map((x) => (x.id === id ? { ...x, state: "in", n: x.n + 1 } : x)));
        back = () => queryClient.setQueryData(key, was);
      },
      back: () => back(),
      run: async () => undefined,
      undo: async () => undefined,
    });
  };
  const now = () => queryClient.getQueryData<L>(key)!.map((x) => `${x.id}:${x.state}:${x.n}`).join(" ");
  const old: L = [{ id: "a", state: "out", n: 0 }, { id: "b", state: "out", n: 0 }];

  test("never brings the old value back, and what is new in it is kept", async () => {
    await fetchAs(old);
    later({ policy: "student.remind", word: "x", keep: [], show: () => queryClient.setQueryData<L>(key, (l) => l!.map((x) => (x.id === "a" ? { ...x, state: "in", n: x.n + 1 } : x))) });
    expect(now()).toBe("a:in:1 b:out:0");
    await fetchAs([old[0]!, { id: "b", state: "late", n: 5 }]);
    expect(now()).toBe("a:in:1 b:late:5");
  });
  test("two taps, Undo of the first: only the first goes back, with what was fetched meanwhile", async () => {
    await fetchAs(old);
    const a = mark("a");
    mark("b");
    await fetchAs([{ id: "a", state: "late", n: 3 }, old[1]!]);
    expect(now()).toBe("a:in:4 b:in:1");
    takeBack(a);
    expect(now()).toBe("a:late:3 b:in:1");
  });
});

test("the bar says only what is true now", () => {
  const w = (o: Partial<Waiting>) => ({ id: 1, until: 0, ms: 10_000, word: "Accepted", policy: "work.decide", ...o }) as Waiting;
  expect(underWord(w({ held: true, note: "Riya is told" }), 0)).toBe("Riya is told in 10 seconds");
  expect(underWord(w({ held: true }), 0)).toBe("Not sent yet");
  expect(underWord(w({ undo: async () => undefined }), 0)).toBe("Saving");
  expect(underWord(w({ undo: async () => undefined, answered: true, note: "They are told" }), 2)).toBe("They are told in 10 seconds. 2 more can be undone after this");
  expect(underWord(w({ noUndo: true, note: "Riya is told" }), 0)).toBe("Riya is told");
});
