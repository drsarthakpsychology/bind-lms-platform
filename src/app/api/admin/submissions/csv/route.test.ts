import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

const L = "bbbbbbbb-1111-4111-8111-111111111111";
const K = "cccccccc-1111-4111-8111-111111111111";
const h = vi.hoisted(() => ({ me: { id: "v", role: "view_admin" } as unknown, lecture: vi.fn(), course: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireAdmin: async () => h.me }));
vi.mock("@/lib/admin/submissions-review", () => ({ loadLectureRowsAll: h.lecture, loadCourseTaskStats: h.course }));

import { GET } from "./route";

const row = (over: Record<string, unknown> = {}) => ({ name: "Asha Rao", email: "asha@x.org", rollNumber: "V-1", cohorts: ["Cohort 2"], state: "accepted", sentAt: "2026-12-11T10:00:00Z", late: true, link: { url: "https://www.linkedin.com/feed/update/urn:li:activity:7140000000000000001", handle: null }, redoCount: 1, score: 8, feedback: "Good", note: null, reviewedAt: "2026-12-12T04:30:00Z", flags: [{ text: "Name not in link" }], ...over });
const task = { kindLabel: "LinkedIn post", maxMarks: 10 };

beforeEach(() => {
  h.me = { id: "v", role: "view_admin" };
  h.lecture.mockResolvedValue({
    lecture: { id: L, title: "History taking", courseTitle: "Foundations" },
    task,
    rows: [row(), row({ name: "मीरा शर्मा", email: "meera@x.org", state: "not_done", sentAt: null, link: null, score: null, feedback: null, reviewedAt: null, redoCount: 0, flags: [] }), row({ name: "=HYPERLINK(\"x\")", feedback: "+cmd|calc", state: "sent", score: null })],
  });
  h.course.mockResolvedValue({ course: { id: K, title: "Foundations" }, lectures: [], totals: {}, rows: [{ lessonId: L, lectureTitle: "History taking", task, row: row() }] });
});

describe("task CSV", () => {
  it("one row per roster student incl. Not sent, BOM, India time, Hindi names, marks and feedback", async () => {
    const res = await GET(new Request(`http://x/api/admin/submissions/csv?lesson=${L}`));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("text/csv");
    expect(res.headers.get("content-disposition")).toMatch(/task-history-taking-\d{4}-\d{2}-\d{2}\.csv/);
    const buf = new Uint8Array(await res.arrayBuffer());
    expect([...buf.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const text = new TextDecoder().decode(buf.slice(3));
    const lines = text.trimEnd().split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines[0]).toContain('"Name","Email","Roll number","Cohort","Course","Lecture","Kind","Status","Link"');
    expect(lines[0]).toContain('"Marks","Out of","Feedback"');
    expect(lines[1]).toContain('"Asha Rao","asha@x.org","V-1","Cohort 2","Foundations","History taking","LinkedIn post","Accepted"');
    expect(lines[1]).toContain('"11 Dec 2026, 15:30"');
    expect(lines[1]).toContain('"Yes","1","8","10","Good"');
    expect(lines[2]).toContain('"मीरा शर्मा"');
    expect(lines[2]).toContain('"Not sent"');
  });
  it("is formula safe", async () => {
    const text = await (await GET(new Request(`http://x/api/admin/submissions/csv?lesson=${L}`))).text();
    expect(text).toContain(`"'=HYPERLINK(""x"")"`);
    expect(text).toContain(`"'+cmd|calc"`);
  });
  it("per course", async () => {
    const res = await GET(new Request(`http://x/api/admin/submissions/csv?course=${K}`));
    expect(res.status).toBe(200);
    expect(res.headers.get("content-disposition")).toMatch(/tasks-foundations-/);
    expect(h.course).toHaveBeenCalledWith(K, { withRows: true });
  });
  it("admins only; a lecture or course is needed", async () => {
    expect((await GET(new Request(`http://x/api/admin/submissions/csv`))).status).toBe(400);
    h.lecture.mockResolvedValueOnce(null);
    expect((await GET(new Request(`http://x/api/admin/submissions/csv?lesson=${L}`))).status).toBe(404);
    h.me = null;
    expect((await GET(new Request(`http://x/api/admin/submissions/csv?lesson=${L}`))).status).toBe(401);
  });
});
