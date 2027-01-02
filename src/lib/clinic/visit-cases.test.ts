import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/test-mode/server", () => ({ currentTestScope: async () => null, sandboxRecipients: async (x: string[]) => x }));
vi.mock("@/lib/notify/clinic", () => ({ notifyClinic: async () => 1, notifyClinicResult: async () => ({ notified: 1, failed: 0 }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import { addExtra, removeExtra } from "./admin";
import { getMyLeave, getMyOpd } from "./student";
import type { PaperStore } from "./papers/storage";
import { liveAttendance } from "./admin";
import { reviewerFile } from "./papers/review";
import { acceptVisit, adminVisitCases, askAgain, decideVisit, myVisitCases, sendVisit, sendVisitBack, startVisitUpload, takeVisitBack, visitSendSchema, visitUploadSchema } from "./visit-cases";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const S = "11111111-1111-4111-8111-111111111111";
const PEER = "44444444-4444-4444-8444-444444444444";
const ADMIN = { id: "aaaaaaaa-0000-4000-8000-000000000001", role: "admin" };
const DAY = "a5a5a5a5-0000-4000-8000-000000000001";
const LATER = "a5a5a5a5-0000-4000-8000-000000000002";
const OPD = "5e5e5e5e-0000-4000-8000-000000000001";
/** Friday 13 Nov 2026, 11:00 in India (the OPD was 08:00 to 10:00). */
const NOW = Date.parse("2026-11-13T05:30:00Z");
const NEXT_DAY = NOW + 24 * 3_600_000;
const PDF = new Uint8Array(Buffer.from("%PDF-1.7\n%%EOF"));
const IN = "2026-11-13T02:30:00.000Z";
const OUT = "2026-11-13T04:30:00.000Z";
const id = (n: number, caseNo = 1) => `eeeeeeee-0000-4000-8000-${String(caseNo).padStart(4, "0")}0000000${n}`;
const pdfOf = (client: number, n: number) => new Uint8Array(Buffer.from(`%PDF-1.7\n${client} ${n}\n%%EOF`));

function world(over: Record<string, Record<string, unknown>[]> = {}) {
  const db = makeTestDb(
    {
      cohorts: [{ id: COHORT, name: "Cohort 2", created_at: "2026-10-01T00:00:00Z" }],
      profiles: [S, PEER].map((u, i) => ({ id: u, name: `Student ${i}`, roll_number: `R${i}`, role: "student", email: `s${i}@example.com` })),
      cohort_members: [S, PEER].map((u) => ({ cohort_id: COHORT, user_id: u, added_at: "2026-11-01T00:00:00Z" })),
      clinic_sessions: [{ id: OPD, cohort_ids: [COHORT], slot_id: null, date: "2026-11-13", start_time: "08:00:00", end_time: "10:00:00", kind: "opd_morning", title: "OPD Morning", place: null, online_link: null, compulsory: false, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null }],
      clinic_opd_assignments: [
        { id: DAY, cohort_id: COHORT, user_id: S, date: "2026-11-13", batch: "morning", state: "published", source: "new", published_at: null },
        { id: LATER, cohort_id: COHORT, user_id: S, date: "2026-11-20", batch: "morning", state: "published", source: "new", published_at: null },
      ],
      clinic_case_quotas: [{ user_id: S, cohort_id: COHORT, base: 8 }],
      clinic_leave_allowances: [{ user_id: S, cohort_id: COHORT, allowance: 2 }],
      clinic_attendance: [],
      clinic_case_logs: [],
      clinic_opd_events: [],
      ...over,
    },
    ["clinic_opd_rounds", "clinic_online_marks"],
    { clinic_attendance: [["session_id", "user_id"]] },
  );
  const files = new Map<string, Uint8Array>();
  const store: PaperStore = {
    signPut: async (key) => `https://r2.example/${key}`,
    head: async (key) => (files.has(key) ? { size: files.get(key)!.length, contentType: "application/pdf" } : null),
    read: async (key) => files.get(key) ?? null,
    remove: async (key) => void files.delete(key),
    signGet: async (key) => `https://r2.example/get/${key}`,
  };
  const t = () => db.tables as Record<string, Record<string, unknown>[]>;
  /** The student sends the count and a PDF for each case: a place and the file for each, then all together. */
  const send = async (cases: number, client = 1, now = NOW) => {
    const ups = [];
    for (let n = 1; n <= cases; n++) {
      const one = await startVisitUpload(db, store, S, DAY, { clientId: id(client, n), bytes: PDF.length, name: `case ${n}.pdf`, caseNo: n }, now);
      files.set(one.uploadUrl.replace("https://r2.example/", ""), pdfOf(client, n));
      ups.push(one);
    }
    const paperIds = ups.map((u) => u.paperId);
    return { up: ups[0]!, paperIds, visit: await sendVisit(db, store, S, DAY, { paperIds, cases, detailsRemoved: true }, now) };
  };
  const done = async (now = NOW) => (await getMyOpd(db, S, COHORT, now)).quota.done;
  const att = () => t().clinic_attendance![0];
  return { db, store, files, t, send, done, att };
}

describe("one count and one PDF for an OPD day", () => {
  it("sent together once: waits, and nothing counts yet; sending again is safe", async () => {
    const w = world();
    const { paperIds, visit } = await w.send(3);
    expect(visit).toMatchObject({ state: "waiting", cases: 3, files: [{ caseNo: 1, name: "case 1.pdf" }, { caseNo: 2 }, { caseNo: 3 }] });
    await sendVisit(w.db, w.store, S, DAY, { paperIds, cases: 3, detailsRemoved: true }, NOW);
    expect(w.t().clinic_case_papers).toHaveLength(3);
    expect(w.t().clinic_case_records!.filter((r) => r.completion !== "void")).toHaveLength(3);
    expect(await w.done()).toBe(0);
    expect(w.att()).toBeUndefined();
    // Waiting for the admin the next day: not missed, no leave used.
    expect((await getMyLeave(w.db, S, COHORT, NEXT_DAY)).balance.used).toBe(0);
  });

  it("one PDF for each case: several cases in one PDF, and a missing one are refused; what is inside is never compared", async () => {
    const w = world();
    const up = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(1), bytes: 20, name: "all.pdf" }, NOW);
    w.files.set(up.uploadUrl.replace("https://r2.example/", ""), PDF);
    // An app version made for one PDF a day: refused for three cases, fine for one.
    await expect(sendVisit(w.db, w.store, S, DAY, { paperId: up.paperId, cases: 3, detailsRemoved: true }, NOW)).rejects.toThrow("Send one PDF for each case");
    await expect(sendVisit(w.db, w.store, S, DAY, { paperIds: [up.paperId], cases: 2, detailsRemoved: true }, NOW)).rejects.toThrow("Add one PDF for each case");
    const two = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(1, 2), bytes: 20, name: "again.pdf", caseNo: 2 }, NOW);
    w.files.set(two.uploadUrl.replace("https://r2.example/", ""), PDF);
    await expect(sendVisit(w.db, w.store, S, DAY, { paperIds: [up.paperId, two.paperId], cases: 2, detailsRemoved: true }, NOW)).resolves.toMatchObject({ state: "waiting", cases: 2 });
  });

  it("the reason can be for one PDF: the student sees which case, an older app reads it in the one line", async () => {
    const w = world();
    const { up, paperIds } = await w.send(3);
    const told = vi.fn(async () => 1);
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "send_back", note: "Page 2 is missing", wrong: [paperIds[1]!] }, NOW, told);
    const v = (await myVisitCases(w.db, S, COHORT, NOW)).visits[0]!;
    expect(v).toMatchObject({ state: "sent_back", note: "Case 2: Page 2 is missing" });
    expect(v.files!.map((f) => [f.fix, f.note])).toEqual([[false, null], [true, "Page 2 is missing"], [false, null]]);
    expect(told).toHaveBeenCalledWith(expect.objectContaining({ text: expect.stringContaining("case 2 of that day: Page 2 is missing") }));
    // A PDF that is not of this day is refused.
    await expect(decideVisit(w.db, ADMIN, up.paperId, { decision: "send_back", note: "x", wrong: [id(9)] }, NOW)).rejects.toThrow("newer PDF");
    await takeVisitBack(w.db, ADMIN, up.paperId, NOW);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]).toMatchObject({ state: "waiting", note: null });
  });

  it("the decisions before are kept and shown, without the one that stands", async () => {
    const w = world();
    const { up } = await w.send(1);
    await sendVisitBack(w.db, ADMIN, up.paperId, "Too dark", NOW);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]!.earlier).toEqual([]);
    const again = await w.send(1, 2, NOW + 1000);
    await sendVisitBack(w.db, ADMIN, again.up.paperId, "Page 2 is blank", NOW + 2000);
    const want = [expect.objectContaining({ decision: "sent_back", reason: "Too dark" })];
    expect((await myVisitCases(w.db, S, COHORT, NOW + 3000)).visits[0]!.earlier).toEqual(want);
    expect((await adminVisitCases(w.db, ADMIN, COHORT, NOW + 3000)).sentBack[0]!.earlier).toEqual(want);
  });

  it("opened and not decided: closed for the student for half an hour, then a wrong file can be changed; the old screen cannot accept it unread", async () => {
    const w = world();
    const { up, paperIds } = await w.send(2);
    await reviewerFile(w.db, w.store, ADMIN, up.paperId, false, NOW);
    expect((await myVisitCases(w.db, S, COHORT, NOW + 60_000)).visits[0]!.canSend).toBe(false);
    await expect(w.send(2, 2, NOW + 60_000)).rejects.toThrow("The admin is looking");
    const later = NOW + 31 * 60_000;
    expect((await myVisitCases(w.db, S, COHORT, later)).visits[0]!.canSend).toBe(true);
    const fixed = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(3, 2), bytes: 20, name: "b.pdf", caseNo: 2 }, later);
    w.files.set(fixed.uploadUrl.replace("https://r2.example/", ""), pdfOf(3, 2));
    await sendVisit(w.db, w.store, S, DAY, { paperIds: [paperIds[0]!, fixed.paperId], cases: 2, detailsRemoved: true }, later);
    await expect(decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 2, papers: paperIds }, later)).rejects.toThrow("newer PDF");
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 2, papers: [paperIds[0]!, fixed.paperId] }, later);
    expect(await w.done(later)).toBe(2);
  });

  it("an older app that does not say what it showed: a PDF that came after the one it names is never accepted unread", async () => {
    const w = world();
    const { up, paperIds } = await w.send(2);
    const fixed = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(3, 2), bytes: 20, name: "b.pdf", caseNo: 2 }, NOW + 1000);
    w.files.set(fixed.uploadUrl.replace("https://r2.example/", ""), pdfOf(3, 2));
    await sendVisit(w.db, w.store, S, DAY, { paperIds: [paperIds[0]!, fixed.paperId], cases: 2, detailsRemoved: true }, NOW + 1000);
    await expect(decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 2 }, NOW + 2000)).rejects.toThrow("newer PDF");
    expect(await w.done()).toBe(0);
    // Loaded again, the list leads with the newest one.
    const row = (await adminVisitCases(w.db, ADMIN, COHORT, NOW + 3000)).waiting[0]!;
    expect(row.paperId).toBe(fixed.paperId);
    await decideVisit(w.db, ADMIN, row.paperId!, { decision: "accept", cases: 2 }, NOW + 3000);
    expect(await w.done()).toBe(2);
  });

  it("a PDF of the day that is not a case is on the screen too, and does not stop Accept", async () => {
    const w = world();
    const { up, paperIds } = await w.send(2);
    w.t().clinic_case_papers!.push({ ...w.t().clinic_case_papers![0]!, id: id(8), kind: "mmcq", client_id: id(8) });
    const shown = (await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting[0]!.files!.map((f) => f.paperId);
    expect(shown).toHaveLength(3);
    await expect(decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 2, papers: [paperIds[0]!, id(8)] }, NOW)).rejects.toThrow("newer PDF");
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "accept", cases: 2, papers: shown }, NOW);
    expect(await w.done()).toBe(2);
  });

  it("sent back for some cases: each of them needs its own new PDF before its reason goes", async () => {
    for (const ticked of [[2], [2, 3], [1, 2, 3]]) {
      const w = world();
      const { up, paperIds } = await w.send(3);
      await decideVisit(w.db, ADMIN, up.paperId, { decision: "send_back", note: "Page 2 is missing", wrong: ticked.map((n) => paperIds[n - 1]!) }, NOW);
      const now = [...paperIds];
      const change = async (n: number) => {
        const one = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(4, n), bytes: 20, name: `new ${n}.pdf`, caseNo: n }, NOW + 1000);
        w.files.set(one.uploadUrl.replace("https://r2.example/", ""), pdfOf(4, n));
        now[n - 1] = one.paperId;
      };
      const send = () => sendVisit(w.db, w.store, S, DAY, { paperIds: now, cases: 3, detailsRemoved: true }, NOW + 1000);
      if (!ticked.includes(1)) await change(1);
      for (const n of ticked) {
        await expect(send()).rejects.toThrow(now.every((p, i) => p === paperIds[i]) ? "Change the PDF that needs fixing" : `Case ${n} still needs a new PDF`);
        expect((await myVisitCases(w.db, S, COHORT, NOW + 1000)).visits[0]).toMatchObject({ state: "sent_back", note: expect.stringContaining("Page 2 is missing") });
        await change(n);
      }
      expect(await send()).toMatchObject({ state: "waiting", cases: 3, note: null });
    }
  });

  it("without the decisions before, and what waits is read with the batch: two reads less", async () => {
    const w = world();
    await w.send(1);
    const read = vi.spyOn(w.db, "from");
    const asked = async (earlier: boolean) => {
      read.mockClear();
      const row = (await adminVisitCases(w.db, ADMIN, COHORT, NOW, { earlier })).waiting[0]!;
      return ["earlier" in row, read.mock.calls.filter(([t]) => t === "clinic_opd_events").length];
    };
    const [has, reads] = await asked(true);
    expect(has).toBe(true);
    expect(await asked(false)).toEqual([false, Number(reads) - 2]);
  });

  it("one bad file of three: it says which case, and the admin sees nothing yet", async () => {
    const w = world();
    const ids: string[] = [];
    for (const n of [1, 2, 3]) {
      const up = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(1, n), bytes: 20, name: `${n}.pdf`, caseNo: n }, NOW);
      w.files.set(up.uploadUrl.replace("https://r2.example/", ""), n === 2 ? new Uint8Array(Buffer.from("a photo")) : pdfOf(1, n));
      ids.push(up.paperId);
    }
    await expect(sendVisit(w.db, w.store, S, DAY, { paperIds: ids, cases: 3, detailsRemoved: true }, NOW)).rejects.toMatchObject({ message: expect.stringContaining("Case 2: This is not a PDF"), details: { caseNo: 2 } });
    expect((await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting).toEqual([]);
  });

  it("sent back: only the PDF that was wrong is sent again, the others stay", async () => {
    const w = world();
    const { up, paperIds } = await w.send(3);
    await sendVisitBack(w.db, ADMIN, up.paperId, "Case 2 is not clear", NOW);
    await expect(sendVisit(w.db, w.store, S, DAY, { paperIds, cases: 3, detailsRemoved: true }, NOW)).rejects.toThrow("Change the PDF that needs fixing");
    const fixed = await startVisitUpload(w.db, w.store, S, DAY, { clientId: id(2, 2), bytes: 20, name: "clear.pdf", caseNo: 2 }, NOW + 1000);
    w.files.set(fixed.uploadUrl.replace("https://r2.example/", ""), pdfOf(2, 2));
    const visit = await sendVisit(w.db, w.store, S, DAY, { paperIds: [paperIds[0]!, fixed.paperId, paperIds[2]!], cases: 3, detailsRemoved: true }, NOW + 1000);
    expect(visit).toMatchObject({ state: "waiting", cases: 3, note: null, files: [{ paperId: paperIds[0] }, { paperId: fixed.paperId, name: "clear.pdf", caseNo: 2 }, { paperId: paperIds[2] }] });
    await acceptVisit(w.db, ADMIN, visit.paperId!, NOW + 2000);
    expect(await w.done()).toBe(3);
    expect(w.t().clinic_case_papers!.map((p) => p.status).sort()).toEqual(["approved", "approved", "approved", "superseded"]);
  });

  it("Remove and ask again: also after Approve; the PDFs leave every list, the student is told the last date and can send afresh", async () => {
    const w = world();
    const { up } = await w.send(2);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    const told: string[] = [];
    await expect(askAgain(w.db, ADMIN, up.paperId, " ", NOW)).rejects.toThrow("Write why");
    const r = await askAgain(w.db, ADMIN, up.paperId, "Case 2 <is blank>", NOW, async (n) => told.push(`${n.alsoEmail} ${n.html}`));
    expect(r.state).toBe("to_send");
    expect(told).toHaveLength(1);
    expect(told[0]).toContain("true <p>We removed the PDFs");
    expect(told[0]).toContain("Case 2 &lt;is blank&gt;");
    // 3 days after the OPD of 13 November.
    expect(told[0]).toContain("Last date: Mon, 16 Nov");
    expect([await w.done(), w.t().clinic_attendance!.length]).toEqual([0, 0]);
    expect((await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting).toEqual([]);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]).toMatchObject({ state: "to_send", canSend: true, files: [], lastDate: "2026-11-16" });
    expect((await w.send(2, 5, NOW + 1000)).visit.state).toBe("waiting");
  });

  it("the same PDF on another OPD day is taken; the admin reads it on that day, the student never does", async () => {
    const w = world();
    await w.send(1);
    const later = Date.parse("2026-11-20T12:00:00Z");
    const up = await startVisitUpload(w.db, w.store, S, LATER, { clientId: id(2), bytes: PDF.length, name: "case.pdf", caseNo: 1 }, later);
    w.files.set(up.uploadUrl.replace("https://r2.example/", ""), pdfOf(1, 1));
    const sent = await sendVisit(w.db, w.store, S, LATER, { paperIds: [up.paperId], cases: 1, detailsRemoved: true }, later);
    const marks = (await adminVisitCases(w.db, ADMIN, COHORT, later)).waiting.map((v) => [v.date, v.check?.same]);
    expect(marks).toEqual([["2026-11-13", undefined], ["2026-11-20", "The same file as on 13 November"]]);
    expect(JSON.stringify([sent, await myVisitCases(w.db, S, COHORT, later)])).not.toMatch(/same/i);
  });

  it("takes the name a phone gives an upload: a uuid as it is, any other as its own uuid, the same on every try", async () => {
    const ask = (clientId: string) => visitUploadSchema.safeParse({ clientId, bytes: 10, name: "case.pdf", caseNo: 1 });
    expect(ask(id(1)).data?.clientId).toBe(id(1));
    const app = ask("wmk1x2ab-1-9f3kd02a").data?.clientId;
    expect(app).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(ask("wmk1x2ab-1-9f3kd02a").data?.clientId).toBe(app);
    expect(ask("wmk1x2ab-2-9f3kd02a").data?.clientId).not.toBe(app);
    // Read a second time (the website's own action) it stays the same.
    expect(ask(app!).data?.clientId).toBe(app);
    expect(ask("short").success).toBe(false);
    const w = world();
    const one = await startVisitUpload(w.db, w.store, S, DAY, { clientId: app!, bytes: 10 }, NOW);
    expect((await startVisitUpload(w.db, w.store, S, DAY, { clientId: app!, bytes: 10 }, NOW)).paperId).toBe(one.paperId);
  });

  it("only my own day, on or after it", async () => {
    const w = world();
    await expect(startVisitUpload(w.db, w.store, PEER, DAY, { clientId: id(1), bytes: 10 }, NOW)).rejects.toThrow("not found");
    await expect(startVisitUpload(w.db, w.store, S, LATER, { clientId: id(1), bytes: 10 }, NOW)).rejects.toThrow("on the OPD day or after it");
  });

  it("Accept, one tap: the cases count and the student is present with the planned times", async () => {
    const w = world();
    const { up } = await w.send(3);
    const r = await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    expect(r).toEqual({ state: "accepted", message: "Accepted. 3 cases counted. Marked present." });
    expect(await w.done()).toBe(3);
    expect(w.att()).toMatchObject({ session_id: OPD, user_id: S, in_at: IN, out_at: OUT, on_time: true, marked_by: ADMIN.id });
    // A second tap changes nothing.
    expect((await acceptVisit(w.db, ADMIN, up.paperId, NOW)).message).toBe("Already accepted.");
    expect(w.t().clinic_attendance).toHaveLength(1);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]).toMatchObject({ state: "accepted", cases: 3, canSend: false });
  });

  it("Take back undoes both, and it can be accepted again", async () => {
    const w = world();
    const { up } = await w.send(3);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    const r = await takeVisitBack(w.db, ADMIN, up.paperId, NOW + 60_000);
    expect(r.state).toBe("waiting");
    expect(await w.done()).toBe(0);
    expect(w.t().clinic_attendance).toEqual([]);
    expect(w.t().clinic_case_logs).toEqual([]);
    expect((await adminVisitCases(w.db, ADMIN, COHORT, NOW)).waiting).toHaveLength(1);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW + 120_000);
    expect(await w.done()).toBe(3);
  });

  it("real times stay: a check-in with no check-out only gets the check-out, and Take back removes only that", async () => {
    const real = "2026-11-13T02:41:00.000Z";
    const w = world({ clinic_attendance: [{ id: "att1", session_id: OPD, user_id: S, in_at: real, out_at: null, in_method: "qr", out_method: null, note: null, marked_by: null, updated_at: real }] });
    const { up } = await w.send(2);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    expect(w.att()).toMatchObject({ in_at: real, in_method: "qr", out_at: OUT });
    await takeVisitBack(w.db, ADMIN, up.paperId, NOW);
    expect(w.att()).toMatchObject({ in_at: real, out_at: null });
  });

  it("attendance an admin set by hand is never overwritten: present keeps its times, absent stays absent", async () => {
    const hand = { id: "att1", session_id: OPD, user_id: S, in_at: "2026-11-13T03:00:00.000Z", out_at: "2026-11-13T04:00:00.000Z", in_method: "manual", out_method: "manual", note: "By the admin", marked_by: ADMIN.id, updated_at: "2026-11-13T04:00:00.000Z" };
    const w = world({ clinic_attendance: [{ ...hand }] });
    const { up } = await w.send(2);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    expect(w.att()).toMatchObject(hand);
    await takeVisitBack(w.db, ADMIN, up.paperId, NOW);
    expect(w.att()).toMatchObject(hand);

    const absent = { ...hand, in_at: null, out_at: null, in_method: null, out_method: null, note: "Marked absent by the admin" };
    const x = world({ clinic_attendance: [{ ...absent }] });
    const sent = await x.send(2);
    expect((await acceptVisit(x.db, ADMIN, sent.up.paperId, NOW)).message).toContain("You marked them absent");
    expect(x.att()).toMatchObject(absent);
    expect(await x.done()).toBe(2);

    // The admin saw "Absent", was asked, and approves anyway: present, and Take back brings the Absent back.
    const y = world({ clinic_attendance: [{ ...absent }] });
    const again = await y.send(2);
    await expect(decideVisit(y.db, { ...ADMIN, role: "view_admin" }, again.up.paperId, { decision: "accept", cases: 2, present: true }, NOW)).rejects.toThrow("Only the Super Admin");
    expect((await decideVisit(y.db, ADMIN, again.up.paperId, { decision: "accept", cases: 2, present: true }, NOW)).message).toContain("Marked present");
    expect(y.att()).toMatchObject({ in_at: IN, out_at: OUT });
    await takeVisitBack(y.db, ADMIN, again.up.paperId, NOW);
    expect(y.att()).toMatchObject({ in_at: null, out_at: null, note: "Marked absent by the admin", marked_by: ADMIN.id });
  });

  it("the session page: what each student sent, and Absent after Approve takes the cases back when asked", async () => {
    const w = world();
    const row = async () => (await liveAttendance(w.db, OPD, NOW)).rows.find((r) => r.userId === S)!;
    expect((await row()).visit).toMatchObject({ state: "to_send", paperId: null });
    const { up } = await w.send(3);
    expect((await row()).visit).toMatchObject({ state: "waiting", cases: 3, paperId: up.paperId });
    expect((await adminVisitCases(w.db, ADMIN, COHORT, NOW)).sessions).toMatchObject([{ sessionId: OPD, waiting: 1, left: 0, present: 0 }]);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    expect(await row()).toMatchObject({ inAt: IN, visit: { state: "accepted", cases: 3 } });
    await decideVisit(w.db, ADMIN, up.paperId, { decision: "absent" }, NOW + 60_000, async () => 1);
    expect(await w.done()).toBe(0);
    expect(await row()).toMatchObject({ inAt: null, markedAbsent: true, visit: { state: "sent_back" } });
  });

  it("changed by hand after Accept: Take back undoes the cases and leaves that attendance", async () => {
    const w = world();
    const { up } = await w.send(2);
    await acceptVisit(w.db, ADMIN, up.paperId, NOW);
    Object.assign(w.att()!, { out_at: "2026-11-13T04:00:00.000Z", updated_at: new Date(NOW + 5000).toISOString() });
    const r = await takeVisitBack(w.db, ADMIN, up.paperId, NOW + 10_000);
    expect(r.message).toContain("changed by hand");
    expect(w.att()).toMatchObject({ out_at: "2026-11-13T04:00:00.000Z" });
    expect(await w.done()).toBe(0);
  });

  it("Send back needs a reason; the student sees it, fixes the count and sends again", async () => {
    const w = world();
    const { up } = await w.send(5);
    await expect(sendVisitBack(w.db, ADMIN, up.paperId, " ", NOW)).rejects.toThrow("Write what the student has to fix");
    await sendVisitBack(w.db, ADMIN, up.paperId, "Page 2 is blank", NOW);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]).toMatchObject({ state: "sent_back", note: "Page 2 is blank", canSend: true });
    const again = await w.send(2, 2, NOW + 60_000);
    expect(again.visit).toMatchObject({ state: "waiting", cases: 2, note: null });
    await expect(acceptVisit(w.db, ADMIN, up.paperId, NOW + 70_000)).rejects.toThrow("newer PDF");
    await acceptVisit(w.db, ADMIN, again.up.paperId, NOW + 80_000);
    expect(await w.done()).toBe(2);
  });

  it("history that cannot be kept: nothing is accepted", async () => {
    const w = world();
    const { up } = await w.send(2);
    w.db.missing.add("clinic_opd_events");
    await expect(acceptVisit(w.db, ADMIN, up.paperId, NOW)).rejects.toThrow();
    expect(w.t().clinic_attendance).toEqual([]);
    expect(w.t().clinic_case_logs).toEqual([]);
    expect((await myVisitCases(w.db, S, COHORT, NOW)).visits[0]!.state).toBe("waiting");
  });

  it("staff without the permission cannot accept", async () => {
    const w = world({ staff_permissions: [] });
    const { up } = await w.send(2);
    await expect(acceptVisit(w.db, { id: PEER, role: "view_admin" }, up.paperId, NOW)).rejects.toThrow("permission");
    await expect(acceptVisit(w.db, { id: PEER, role: "student" }, up.paperId, NOW)).rejects.toThrow("permission");
  });
});

describe("extra cases", () => {
  it("are added on top of the 8 and can be taken away; the 8 never changes", async () => {
    const w = world();
    const r = await addExtra(w.db, { cohortId: COHORT, userId: S, count: 2, note: "Very good work" }, ADMIN.id, NOW);
    expect(r.quota).toMatchObject({ base: 8, total: 10, extras: [{ count: 2, note: "Very good work" }] });
    const back = await removeExtra(w.db, r.quota.extras[0]!.id!, NOW);
    expect(back.quota).toMatchObject({ base: 8, total: 8, extras: [] });
    await expect(removeExtra(w.db, r.quota.extras[0]!.id!, NOW)).rejects.toThrow("already removed");
  });
});

describe("the patient's details", () => {
  it("nothing is sent without the tick that they are removed", () => {
    const body = { paperId: id(1), cases: 2 };
    expect(visitSendSchema.safeParse(body).success).toBe(false);
    expect(visitSendSchema.safeParse({ ...body, detailsRemoved: false }).success).toBe(false);
    expect(visitSendSchema.safeParse({ ...body, detailsRemoved: true }).success).toBe(true);
  });
});

describe("what still has to be sent", () => {
  it("a day with the admin is not asked for again; sent back, it is", async () => {
    const w = world({ clinic_attendance: [{ id: "x", session_id: OPD, user_id: S, in_at: IN, out_at: OUT, in_method: "manual", out_method: "manual", note: null, marked_by: ADMIN.id }] });
    const day = async () => (await getMyOpd(w.db, S, COHORT, NEXT_DAY)).visits.find((v) => v.assignmentId === DAY)!;
    expect(await day()).toMatchObject({ state: "due" });
    expect((await day()).sent).toBeUndefined();
    const { up } = await w.send(2);
    expect(await day()).toMatchObject({ state: "due", sent: true });
    await sendVisitBack(w.db, ADMIN, up.paperId, "Page 2 is missing", NOW);
    expect((await day()).sent).toBeUndefined();
  });
});

describe("what can be asked leave for", () => {
  it("every class and OPD day until the batch ends, not only the next weeks, and never one that is over or cancelled", async () => {
    const row = (id: string, date: string, over = {}) => ({ id, cohort_ids: [COHORT], slot_id: null, date, start_time: "10:00:00", end_time: "12:00:00", kind: "class", title: "Class", place: null, online_link: null, compulsory: true, status: "scheduled", origin: "one_off", note: null, moved_from: null, tracking_started_at: null, ...over });
    const w = world({ clinic_sessions: [row("c-old", "2026-11-01"), row("c-near", "2026-11-16"), row("c-off", "2026-11-17", { status: "cancelled" }), row("c-far", "2027-02-20")] });
    expect((await getMyLeave(w.db, S, COHORT, NOW)).upcoming!.map((x) => x.id)).toEqual(["c-near", "c-far"]);
  });
});
