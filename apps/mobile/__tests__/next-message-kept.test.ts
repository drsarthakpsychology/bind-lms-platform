/** The words of a message stay on the phone until the server has them. */
let mockSend: () => Promise<unknown> = async () => ({});
jest.mock("@/next/api/messages", () => ({ ...jest.requireActual("@/next/api/messages"), sendMessage: () => mockSend() }));
import { prefs } from "@/lib/storage";
import type { NewMessage } from "@/next/api/messages";
import { draftKept, send } from "@/next/messages/act";
import { finishAll, takeBack, undoStore } from "@/next/undo";

const OUT = "vibha.next.message.out";
const msg = (title: string) => ({ to: { kind: "people", ids: ["u1"] }, toWords: "Riya", title, text: "Room 4", email: false, tomorrow: false, askRead: false }) as unknown as NewMessage;
const tick = () => new Promise((r) => setTimeout(r, 30));
const out = async () => (JSON.parse((await prefs.get(OUT)) ?? "[]") as { title: string }[]).map((x) => x.title);
beforeEach(async () => {
  for (const k of ["vibha.next.message", "vibha.next.message.too", OUT]) await prefs.remove(k);
  undoStore.set({ list: [] });
});

test("kept while it waits and while it is on its way, gone only when the server has it", async () => {
  let done: () => void = () => undefined;
  mockSend = () => new Promise((r) => (done = () => r({ sent: 1 })));
  draftKept.write(msg("Hall"));
  send(msg("Hall"), () => undefined);
  await tick();
  expect(await out()).toEqual(["Hall"]);
  // A new message starts empty meanwhile.
  expect(await draftKept.read()).toBeNull();
  const all = finishAll();
  await tick();
  expect(await out()).toEqual(["Hall"]);
  done();
  await all;
  await tick();
  expect(await out()).toEqual([]);
  expect(await draftKept.read()).toBeNull();
});
test("the server says no, or Undo: every word is there again", async () => {
  mockSend = () => Promise.reject(new Error("no"));
  send(msg("Hall"), () => undefined);
  await tick();
  await finishAll();
  await tick();
  expect((await draftKept.read())?.title).toBe("Hall");
  await prefs.remove("vibha.next.message");
  send(msg("Gate"), () => undefined);
  await tick();
  takeBack();
  await tick();
  expect((await draftKept.read())?.title).toBe("Gate");
});
test("the app was closed in between: the words are offered at the next message", async () => {
  await prefs.set(OUT, JSON.stringify([msg("Left over")]));
  expect((await draftKept.read())?.title).toBe("Left over");
  expect(await out()).toEqual([]);
});
test("a message without a title is not offered again after it is sent", async () => {
  mockSend = async () => ({ sent: 1 });
  // The title stays empty while he writes; on the way out it gets its words.
  draftKept.write(msg(""));
  await tick();
  send(msg("Message from VIBHA"), () => undefined);
  await tick();
  expect(await draftKept.read()).toBeNull();
  await finishAll();
  await tick();
  expect(await draftKept.read()).toBeNull();
});
test("Undo brings a message back and keeps the next one he began", async () => {
  send(msg("Hall"), () => undefined);
  await tick();
  draftKept.write(msg("Gate"));
  await tick();
  takeBack();
  expect((await draftKept.read())?.title).toBe("Hall");
  await prefs.remove("vibha.next.message");
  expect((await draftKept.read())?.title).toBe("Gate");
});
