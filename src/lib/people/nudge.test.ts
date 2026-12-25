import { expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/notify/send", () => ({ sendNotifications: vi.fn() }));
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => ({}) }));
vi.mock("./need-help-data", () => ({ byClinicBatch: vi.fn(), loadNeedHelp: vi.fn(), runningStudents: vi.fn() }));

import { sendNudge } from "./nudge";

const [A, B, GONE] = [1, 2, 3].map((n) => `aaaaaaaa-0000-4000-8000-00000000000${n}`) as [string, string, string];
const NOW = Date.parse("2026-12-26T06:00:00Z");
const setup = () => {
  const sent: { userIds: string[]; html: string; alsoEmail?: boolean }[] = [];
  const deps = {
    running: async () => ({ students: [{ id: A }, { id: B }] }) as never,
    owed: async () => new Map([[A, [{ date: "2026-12-24", last: "2026-12-27" }, { date: "2026-12-21", last: "2026-12-24" }]]]),
    send: (async (n: (typeof sent)[number]) => (sent.push(n), { error: null, created: n.userIds.length, emailed: 0, emailFailed: 0, batchId: null })) as never,
  };
  return { sent, deps };
};
const body = { userIds: [A, B, GONE], title: "T", text: "Hello <b>", alsoEmail: true };

it("OPD PDFs: each student gets their own days and last dates; one who sent them already gets nothing", async () => {
  const { sent, deps } = setup();
  const r = await sendNudge("admin", { ...body, kind: "pdf" }, NOW, deps);
  expect(sent.map((s) => s.userIds)).toEqual([[A]]);
  expect(sent[0]!.html).toContain("OPD Thu 24 Dec.</strong> Last date: Sun 27 Dec.");
  expect(sent[0]!.html).toContain("The last date was Thu 24 Dec. Please send it today.");
  expect(sent[0]!.html).toContain("/opd?view=papers");
  expect(r.message).toBe("Sent to 1 student. 1 student sent the cases already.");
});

it("anything else: one send to the picked students of running batches only, the words made safe", async () => {
  const { sent, deps } = setup();
  const r = await sendNudge("admin", { ...body, kind: "assignments" }, NOW, deps);
  expect(sent).toMatchObject([{ userIds: [A, B], alsoEmail: true }]);
  expect(sent[0]!.html).toContain("Hello &lt;b&gt;");
  expect(r.message).toBe("Sent to 2 students.");
  await expect(sendNudge("admin", { ...body, userIds: [GONE], kind: "any" }, NOW, deps)).rejects.toThrow("not in a running batch");
});
