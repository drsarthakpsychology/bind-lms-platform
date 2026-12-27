import { ApiFailure } from "@/api/errors";
import { netStore } from "@/api/online";
import { api, session } from "@/auth";
import { newPaperJob } from "@/clinic/papers";
import { sendVisit } from "@/clinic/visit-upload";
import { choosePdf, forgetPapers, freshen, loadPapers, openPack, paperStore, sendPack, takeOut } from "@/next/day/send";

jest.mock("@/clinic/paper-road", () => ({ putPaper: jest.fn(async () => undefined) }));
// The files of the test do not exist on a disk; the preview's way takes invented PDFs.
jest.mock("react-native/Libraries/Utilities/Platform", () => ({ __esModule: true, default: { OS: "web", select: (x: Record<string, unknown>) => x.web ?? x.default } }));

const id = "a1";
const day = (over: object = {}) => ({ assignmentId: id, date: "2026-12-28", batch: "morning", files: [] as { paperId: string; name: string | null; caseNo: number | null }[], state: "to_send" as const, cases: null, canSend: true, ...over });
const kept = (...ids: string[]) => ids.map((paperId, i) => ({ paperId, name: `${paperId}.pdf`, caseNo: i + 1 }));
const pack = () => paperStore.get().packs[id];
const jobs = () => pack()!.files.map((f) => ("uri" in f ? f.job.clientId : f.paperId));
const settle = async () => {
  for (let i = 0; i < 30; i++) await new Promise((r) => setTimeout(r, 0));
};
const add = async (at?: number) => expect(await choosePdf(id, 5_000_000, at)).toBeNull();

let theirs: ReturnType<typeof day>;
let calls: { path: string; body: Record<string, unknown> }[];
let answer: (path: string, body: Record<string, unknown>) => unknown;
beforeEach(async () => {
  netStore.set({ offline: false });
  session.store.set({ me: { id: "s1", role: "student" } as never });
  jest.spyOn(session, "hasTokens").mockReturnValue(true);
  theirs = day();
  calls = [];
  answer = (path, body) => (path.endsWith("/upload") ? { paperId: `p-${String(body.clientId)}`, uploadUrl: "https://x/y", headers: {}, expiresAt: "", maxBytes: 1 } : day({ state: "waiting", cases: body.cases }));
  jest.spyOn(api, "get").mockImplementation((async () => ({ v: 1, ready: true, cohortId: "c", maxBytes: 1_000_000, visits: [theirs] })) as never);
  jest.spyOn(api, "post").mockImplementation((async (path: string, body: Record<string, unknown>) => {
    calls.push({ path, body });
    return answer(path, body);
  }) as never);
  forgetPapers();
  await loadPapers();
});
afterEach(() => jest.restoreAllMocks());

it("a case taken out: the PDFs after it move to another case under a new name, the ones before keep theirs", async () => {
  openPack(day());
  await add();
  await add();
  await add();
  const [a, b, c] = jobs();
  takeOut(id, 1);
  expect(jobs()[0]).toBe(a);
  expect([b, c]).not.toContain(jobs()[1]);
  expect(pack()!.files).toHaveLength(2);
});

it("PDFs that Kavya has already never move to another case", () => {
  openPack(day({ files: kept("p1", "p2"), state: "sent_back" }), true);
  takeOut(id, 0);
  expect(jobs()).toEqual(["p1", "p2"]);
  expect(pack()!.error).toContain("last case first");
  takeOut(id, 1);
  expect(jobs()).toEqual(["p1"]);
});

it("an upload begun long ago and closed by the server goes again by itself, and is not stuck for ever", async () => {
  const job = newPaperJob();
  const old = job.clientId;
  const good = answer;
  answer = (path, body) => {
    if (body.clientId === old) throw new ApiFailure("conflict", "This upload has expired. Upload the paper again.", 409);
    return good(path, body);
  };
  await sendVisit(id, [{ file: { uri: "file:///x.pdf", name: "x.pdf", size: 10 }, job }], () => undefined);
  expect(calls.map((x) => x.path.split("/").pop())).toEqual(["upload", "upload", "send"]);
});

it("a file that had arrived but was cleaned up before Send is sent once more by itself", async () => {
  const good = answer;
  let first = true;
  answer = (path, body) => {
    if (path.endsWith("/send") && first) {
      first = false;
      throw new ApiFailure("conflict", "This day changed.", 409, { expired: true });
    }
    return good(path, body);
  };
  const job = { ...newPaperJob(), paperId: "gone", sent: true };
  await sendVisit(id, [{ file: { uri: "file:///x.pdf", name: "x.pdf", size: 10 }, job }], () => undefined);
  expect(calls.map((x) => x.path.split("/").pop())).toEqual(["send", "upload", "send"]);
});

it("papers that waited here never replace papers sent since from another phone without asking", async () => {
  netStore.set({ offline: true });
  openPack(day());
  await add();
  sendPack(id);
  await settle();
  expect(pack()!.state).toBe("wait");
  theirs = day({ state: "waiting", files: kept("other"), cases: 1 });
  netStore.set({ offline: false });
  await settle();
  expect(calls).toEqual([]);
  expect(pack()).toMatchObject({ state: "stopped" });
  expect(pack()!.error).toContain("another phone");
  // He looks and says yes: now it goes.
  sendPack(id);
  await settle();
  expect(calls.map((x) => x.path.split("/").pop())).toEqual(["upload", "send"]);
  expect(pack()).toBeUndefined();
});

it("the day changed at Kavya's: a paper that is gone gives way, own files stay", async () => {
  openPack(day({ files: kept("p1", "p2"), state: "sent_back" }), true);
  await add(1);
  const own = jobs()[1];
  freshen(day({ files: kept("p9", "p2"), state: "sent_back" }));
  expect(jobs()).toEqual(["p9", own]);
  freshen(day({ files: [], state: "to_send" }));
  expect(pack()!.files).toHaveLength(1);
  expect(pack()!.files[0]).toHaveProperty("uri");
});
