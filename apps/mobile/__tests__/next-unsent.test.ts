/** An action that waits on the phone is not lost when the app is closed, and is never done twice. */
const mockPost = jest.fn();
const mockMe = { id: "u1" };
let mockPhase = "ready";
jest.mock("@/auth", () => ({
  api: { post: (...a: unknown[]) => mockPost("POST", ...a), put: (...a: unknown[]) => mockPost("PUT", ...a), patch: (...a: unknown[]) => mockPost("PATCH", ...a), del: (...a: unknown[]) => mockPost("DELETE", ...a), serverNow: () => Date.now() },
  onSignedOut: () => () => undefined,
  beforeSignOut: () => undefined,
  session: { hasTokens: () => true, store: { get: () => ({ phase: mockPhase, me: mockMe }), subscribe: () => () => undefined } },
  useSession: () => null,
}));
jest.mock("@/next/connections", () => ({ changed: jest.fn() }));
import { ApiFailure } from "@/api/errors";
import { prefs } from "@/lib/storage";
import { toastStore } from "@/lib/toast";
import { changed } from "@/next/connections";
import { finishAll, later, takeBack, undoStore } from "@/next/undo";
import { forgetRun, resumeUnsent, TOO_OLD_MS, unsentWritten } from "@/next/unsent";

const KEY = "vibha.next.unsent.v1";
const disk = async () => JSON.parse((await prefs.get(KEY)) ?? "[]") as { key: string; word: string; state: string }[];
const write = { method: "POST" as const, path: "/admin/messages", body: { title: "Hi" } };
/** As if the phone had closed the app: what was in memory is gone. */
const closeApp = async () => {
  await unsentWritten();
  undoStore.set({ list: [] });
  forgetRun();
  jest.clearAllTimers();
};
const pass = async () => {
  for (let i = 0; i < 20; i++) await Promise.resolve();
};
beforeEach(async () => {
  jest.useFakeTimers({ doNotFake: ["queueMicrotask", "nextTick"] });
  mockPost.mockReset().mockResolvedValue({ sent: 1 });
  (changed as jest.Mock).mockClear();
  await prefs.remove(KEY);
  forgetRun();
  undoStore.set({ list: [] });
  toastStore.set({ text: null });
  mockMe.id = "u1";
});
afterEach(() => jest.useRealTimers());

test("closed within the ten seconds: the next open sends it, once, and says so", async () => {
  later({ policy: "student.remind", word: "Reminder to Riya", keep: [write], changes: "message.send" });
  await closeApp();
  expect(mockPost).not.toHaveBeenCalled();
  await resumeUnsent();
  await resumeUnsent();
  expect(mockPost.mock.calls).toEqual([["POST", "/admin/messages", { title: "Hi" }, { key: expect.stringMatching(/^[A-Za-z0-9_.:-]{8,100}$/) }]]);
  expect(toastStore.get().text).toBe("From last time, done now: Reminder to Riya.");
  expect(changed).toHaveBeenCalledWith("message.send");
  await unsentWritten();
  expect(await disk()).toEqual([]);
});

test("closed while it was on its way: the second try carries the same name, so the server does it once", async () => {
  let end: () => void = () => undefined;
  mockPost.mockReturnValueOnce(new Promise((r) => (end = () => r({}))));
  later({ policy: "student.remind", word: "Reminder to Riya", keep: [write] });
  void finishAll();
  await closeApp();
  expect((await disk())[0]).toMatchObject({ state: "going" });
  await resumeUnsent();
  expect(mockPost).toHaveBeenCalledTimes(2);
  expect(mockPost.mock.calls[1]![3]).toEqual(mockPost.mock.calls[0]![3]);
  end();
  await pass();
});

test("the same with its own sending: it is given the name, so a try after a closed app repeats nothing", async () => {
  const run = jest.fn((name?: string) => mockPost(write.path, write.body, { key: name }) as Promise<unknown>);
  let end: () => void = () => undefined;
  mockPost.mockReturnValueOnce(new Promise((r) => (end = () => r({}))));
  later({ policy: "student.remind", word: "Reminder to Kabir", keep: [write], run });
  void finishAll();
  await closeApp();
  await resumeUnsent();
  const names = mockPost.mock.calls.map((c) => (c.find((x: unknown) => !!x && typeof x === "object" && "key" in (x as object)) as { key?: string } | undefined)?.key);
  expect(names).toHaveLength(2);
  expect(names[0]).toBeTruthy();
  expect(names[1]).toBe(names[0]);
  end();
  await pass();
});

test("Undo and a sent one leave nothing for the next open", async () => {
  later({ policy: "student.remind", word: "A", keep: [write] });
  takeBack();
  later({ policy: "student.remind", word: "B", keep: [write] });
  await finishAll();
  await closeApp();
  await resumeUnsent();
  expect(mockPost).toHaveBeenCalledTimes(1);
});

test("what cannot be sent again is said: it was not sent", async () => {
  later({ policy: "message.new", word: "Sending to Cohort 2", run: async () => undefined });
  await closeApp();
  await resumeUnsent();
  expect(toastStore.get().text).toBe("From last time, not sent: Sending to Cohort 2. Do it again.");
});

test("no internet at the next open: it stays and goes later; a day later it is only said", async () => {
  later({ policy: "student.remind", word: "Reminder", keep: [write] });
  await closeApp();
  mockPost.mockRejectedValueOnce(new ApiFailure("network", ""));
  await resumeUnsent();
  await unsentWritten();
  expect(await disk()).toHaveLength(1);
  await resumeUnsent(Date.now() + TOO_OLD_MS + 1);
  expect(mockPost).toHaveBeenCalledTimes(1);
  expect(toastStore.get().text).toContain("please check if it went: Reminder");
});

test("another person on this phone never sends it", async () => {
  later({ policy: "student.remind", word: "Reminder", keep: [write] });
  await closeApp();
  mockMe.id = "u2";
  await resumeUnsent();
  expect(mockPost).not.toHaveBeenCalled();
});

test("several wait: each can be undone, the others go one after another in the order of the taps", async () => {
  const at: string[] = [];
  const mk = (word: string) => later({ policy: "student.remind", word, keep: [{ ...write, path: `/${word}` }] });
  let go: () => void = () => undefined;
  mockPost.mockImplementation((_m, path: string) => (at.push(path), path === "/a" ? new Promise((r) => (go = () => r({}))) : Promise.resolve({})));
  mk("a");
  mk("b");
  mk("c");
  mk("d");
  expect(takeBack()).toBe(true);
  expect(takeBack(undoStore.get().list[1]!.id)).toBe(true);
  const all = finishAll();
  await pass();
  expect(at).toEqual(["/a"]);
  go();
  await all;
  expect(at).toEqual(["/a", "/c"]);
});
