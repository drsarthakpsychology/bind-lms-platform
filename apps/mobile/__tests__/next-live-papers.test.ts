import { ApiFailure } from "@/api/errors";
import { netStore } from "@/api/online";
import { api, session } from "@/auth";
import { newPaperJob, pdfName } from "@/clinic/papers";
import { sendVisit } from "@/clinic/visit-upload";
import { prefs } from "@/lib/storage";
import { choosePdf, forgetPapers, loadPapers, openPack, paperStore, takeOut, unsentPapers } from "@/next/day/send";

jest.mock("@/clinic/pick-pdf", () => ({ pickPdf: jest.fn(async () => ({ uri: "file:///cache/case.pdf", name: "Scan 12 Dec", size: 2048, mimeType: "application/pdf" })) }));
jest.mock("@/clinic/paper-road", () => ({ putPaper: jest.fn(async () => undefined) }));

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const KEY = "vibha.papers.v2";
const visit = { assignmentId: "a1", date: "2026-12-28", files: [], state: "to_send" as const };
const me = (id: string | null) => session.store.set({ me: id ? ({ id, role: "student" } as never) : null });
const tick = () => new Promise((r) => setTimeout(r, 0));

describe("what the live server asks of a PDF", () => {
  it("the name of an upload is a uuid and the file ends in .pdf, or every PDF is refused", () => {
    expect(newPaperJob().clientId).toMatch(UUID);
    expect(pdfName("Scan 12 Dec")).toBe("Scan 12 Dec.pdf");
    expect(pdfName("case.PDF")).toBe("case.pdf");
    expect(pdfName(`${"a".repeat(300)}.pdf`)).toHaveLength(194);
  });
  it("a file that had arrived before the phone was closed is not sent again", async () => {
    const calls: { path: string; body: Record<string, unknown> }[] = [];
    const post = jest.spyOn(api, "post").mockImplementation((async (path: string, body: Record<string, unknown>) => {
      calls.push({ path, body });
      if (path.endsWith("/upload")) throw new ApiFailure("conflict", "This paper is already uploaded.", 409, { paperId: "p9" });
      return { assignmentId: "a1", date: "2026-12-28", batch: "morning", state: "waiting", cases: 1, files: [], canSend: true };
    }) as never);
    const job = newPaperJob();
    await sendVisit("a1", [{ file: { uri: "file:///x.pdf", name: "x", size: 10 }, job }], () => undefined);
    expect(calls[0]!.body).toMatchObject({ clientId: job.clientId, name: "x.pdf", caseNo: 1 });
    expect(calls[1]).toMatchObject({ path: "/clinic/opd/visits/a1/send", body: { paperIds: ["p9"], cases: 1, detailsRemoved: true } });
    expect(job.sent).toBe(true);
    post.mockRestore();
  });
});

describe("papers on a phone that is signed out", () => {
  beforeEach(async () => {
    netStore.set({ offline: true });
    me("s1");
    forgetPapers();
    await loadPapers();
    openPack(visit);
    expect(await choosePdf("a1", 1_000_000)).toBeNull();
    await tick();
  });
  const signedOut = async () => {
    // What a sign-out for another reason leaves: the memory is empty, the phone's copy stays.
    const raw = await prefs.get(KEY);
    forgetPapers();
    await tick();
    if (raw) await prefs.set(KEY, raw);
  };
  it("the same student finds them again", async () => {
    await signedOut();
    await loadPapers();
    expect(paperStore.get().packs.a1?.files).toHaveLength(1);
    expect(await unsentPapers()).toBe(1);
  });
  it("the next person never sees them, and they are wiped", async () => {
    await signedOut();
    me("s2");
    await loadPapers();
    await tick();
    expect(paperStore.get().packs).toEqual({});
    expect(await prefs.get(KEY)).toBeNull();
  });
  it("logging out on purpose forgets them, and the last file taken out closes the pack", async () => {
    takeOut("a1", 0);
    expect(paperStore.get().packs.a1).toBeUndefined();
    openPack(visit);
    await choosePdf("a1", 1_000_000);
    forgetPapers();
    await tick();
    expect(await prefs.get(KEY)).toBeNull();
    expect(await unsentPapers()).toBe(0);
  });
});
