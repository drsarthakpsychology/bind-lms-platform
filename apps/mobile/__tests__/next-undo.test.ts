jest.mock("@/next/connections", () => ({ changed: jest.fn() }));
import { AccessibilityInfo } from "react-native";
import { toastStore } from "@/lib/toast";
import { changed } from "@/next/connections";
import { finishAll, holdQuery, installUndo, later, settleBatch, takeBack, undoStore, UNDO_MS } from "@/next/undo";

const flush = async () => {
  for (let i = 0; i < 6; i++) await Promise.resolve();
};
beforeEach(() => {
  jest.useFakeTimers();
  undoStore.set({ list: [] });
  (changed as jest.Mock).mockClear();
});
afterEach(() => jest.useRealTimers());

test("nothing is sent before the ten seconds, and once after them", async () => {
  const run = jest.fn(async () => "ok");
  const show = jest.fn();
  later({ policy: "work.decide", word: "Approved", run, show, changes: "leave.approve" });
  expect(show).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(UNDO_MS - 1);
  expect(run).not.toHaveBeenCalled();
  jest.advanceTimersByTime(1);
  await flush();
  expect(run).toHaveBeenCalledTimes(1);
  expect(changed).toHaveBeenCalledWith("leave.approve");
  expect(undoStore.get().list).toHaveLength(0);
});

test("Undo sends nothing and puts the screen back; each gives back its own thing", async () => {
  const a = { run: jest.fn(async () => 1), back: jest.fn() };
  const b = { run: jest.fn(async () => 2), back: jest.fn() };
  later({ policy: "work.decide", word: "A", ...a });
  later({ policy: "work.decide", word: "B", ...b });
  expect(takeBack()).toBe(true);
  expect(b.back).toHaveBeenCalledTimes(1);
  expect(a.back).not.toHaveBeenCalled();
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(b.run).not.toHaveBeenCalled();
  expect(a.run).toHaveBeenCalledTimes(1);
  expect(takeBack()).toBe(false);
});

test("a fault puts the screen back", async () => {
  const back = jest.fn();
  later({ policy: "work.decide", word: "Approved", run: () => Promise.reject(new Error("no")), back });
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(back).toHaveBeenCalledTimes(1);
});

test("a fault never opens a page by itself: it offers it", async () => {
  const reopen = jest.fn();
  later({ policy: "work.decide", word: "Sending to Riya", run: () => Promise.reject(new Error("no")), reopen });
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(reopen).not.toHaveBeenCalled();
  toastStore.get().action!.onPress();
  expect(reopen).toHaveBeenCalledWith(true);
  later({ policy: "work.decide", word: "Sending to Riya", run: async () => 1, reopen });
  takeBack();
  expect(reopen).toHaveBeenLastCalledWith(false);
});

test("sent at once: Undo asks the server to take it back, and the ten seconds send nothing twice", async () => {
  const run = jest.fn(async () => undefined);
  const undo = jest.fn(async () => undefined);
  const id = later({ policy: "work.decide", word: "Moved", run, undo });
  expect(run).toHaveBeenCalledTimes(1);
  await flush();
  takeBack(id);
  await flush();
  expect(undo).toHaveBeenCalledTimes(1);
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(run).toHaveBeenCalledTimes(1);
});

test("leaving the app sends what waits, once", async () => {
  const run = jest.fn(async () => undefined);
  later({ policy: "work.decide", word: "Approved", run });
  await Promise.all([finishAll(), finishAll()]);
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(run).toHaveBeenCalledTimes(1);
});

test("a slow server that says no after the ten seconds still puts the card back, once", async () => {
  let no: (e: Error) => void = () => undefined;
  const back = jest.fn();
  later({ policy: "work.decide", word: "Approved", run: () => new Promise((_, r) => (no = r)), undo: async () => undefined, back });
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(back).not.toHaveBeenCalled();
  no(new Error("too slow"));
  await flush();
  expect(back).toHaveBeenCalledTimes(1);
});

test("an Undo the server refuses says that the decision stands", async () => {
  const stands = jest.fn();
  const show = jest.fn();
  const id = later({ policy: "work.decide", word: "Approved", run: async () => undefined, undo: () => Promise.reject(new Error("told already")), show, stands });
  await flush();
  takeBack(id);
  await flush();
  expect(show).toHaveBeenCalledTimes(2);
  expect(stands).toHaveBeenCalledTimes(1);
});

test("before another batch: what waits for this one is sent, what is done keeps its Undo", async () => {
  const waits = jest.fn(async () => undefined);
  const message = jest.fn(async () => undefined);
  later({ policy: "work.decide", word: "Done already", run: async () => undefined, undo: async () => undefined, batch: true });
  await flush();
  expect(settleBatch()).toBeNull();
  later({ policy: "work.decide", word: "Case added", run: waits, batch: true });
  later({ policy: "work.decide", word: "Message", run: message });
  await settleBatch();
  expect(waits).toHaveBeenCalledTimes(1);
  expect(message).not.toHaveBeenCalled();
  expect(undoStore.get().list.map((w) => w.word)).toEqual(["Done already", "Message"]);
});

test("with a screen reader it stands thirty seconds, and the server is asked to hold as long", async () => {
  let turn: (on: boolean) => void = () => undefined;
  jest.spyOn(AccessibilityInfo, "addEventListener").mockImplementation(((name: string, fn: (on: boolean) => void) => {
    if (name === "screenReaderChanged") turn = fn;
    return { remove: () => undefined };
  }) as never);
  installUndo();
  await flush();
  turn(true);
  const run = jest.fn(async () => "ok");
  later({ policy: "work.decide", word: "Approved", run });
  expect(holdQuery()).toEqual({ query: { undo: "30" } });
  jest.advanceTimersByTime(UNDO_MS * 2);
  expect(run).not.toHaveBeenCalled();
  jest.advanceTimersByTime(UNDO_MS);
  await flush();
  expect(run).toHaveBeenCalledTimes(1);
  turn(false);
  expect(holdQuery()).toBeUndefined();
});
