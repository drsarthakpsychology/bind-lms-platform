import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb, type TestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`redirect:${to}`); } }));

const h = vi.hoisted(() => ({
  db: null as unknown as TestDb,
  profile: { id: "s1", role: "student" } as { id: string; role: string } | null,
  removed: [] as string[][],
  storageDown: false,
  block: vi.fn(async () => "ok" as "ok" | "not_found" | "needs_submission" | "retry"),
  access: vi.fn(async () => ({ ok: true })),
  may: vi.fn(async () => true as boolean | "retry"),
  verified: vi.fn<(bucket: string, path: string) => Promise<number | null>>(async () => 10),
  /** The owner's switch for the server visiting LinkedIn (LINKEDIN_FOLLOW_LINKS). On in these tests unless a test turns it off. */
  follow: true,
  limit: vi.fn<(key: string, limit: number) => Promise<boolean>>(async () => true),
  resolve: vi.fn<(url: string) => Promise<{ outcome: "post"; url: string; key: string; handle: string | null } | { outcome: "refuse"; message: string; why: string } | { outcome: "undecided"; why: string }>>(async () => ({ outcome: "undecided", why: "network" })),
}));

vi.mock("@/lib/course/post-link-resolve", () => ({ resolvePostLink: h.resolve, linkFollowingOn: () => h.follow }));
vi.mock("@/lib/rate-limit", () => ({ rateLimit: h.limit }));

vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => h.profile }));
vi.mock("@/lib/course/complete", () => ({ completionBlock: h.block }));
vi.mock("@/lib/enrollment", () => ({ canSaveLessonProgress: h.access }));
vi.mock("@/lib/storage-verify", () => ({
  verifyObjectExists: h.verified,
  checkObject: async (bucket: string, path: string) => {
    if (h.storageDown) return { state: "unknown" };
    const size = await h.verified(bucket, path);
    return size === null ? { state: "missing" } : { state: "ok", size };
  },
}));
vi.mock("@/lib/course/content-access", () => ({ mayOpenCourseContent: h.may }));
vi.mock("@/lib/supabase/server", () => {
  const client = () => ({
    from: (t: string) => h.db.from(t),
    storage: { from: () => ({ remove: async (paths: string[]) => (h.removed.push(paths), { error: null }) }) },
  });
  return { createClient: async () => client(), createAdminClient: () => client() };
});

import { submissionView, type SubRow } from "@/lib/course/assignment";
import { markLessonComplete, submitLinkAssignment, submitQuizAssignment, submitTextAssignment, submitWithFiles, unsubmitAssignment } from "./actions";

const LESSON = "11111111-1111-4111-8111-111111111111";
const A = "a1";
const form = (text: string) => {
  const f = new FormData();
  f.set("textContent", text);
  return f;
};
const subs = () => h.db.tables.submissions;

beforeEach(() => {
  h.profile = { id: "s1", role: "student" };
  h.removed = [];
  h.storageDown = false;
  h.block.mockReset().mockResolvedValue("ok");
  h.access.mockReset().mockResolvedValue({ ok: true });
  h.may.mockReset().mockResolvedValue(true);
  h.verified.mockReset().mockResolvedValue(10);
  h.resolve.mockReset().mockResolvedValue({ outcome: "undecided", why: "network" });
  h.limit.mockReset().mockResolvedValue(true);
  h.follow = true;
  h.db = makeTestDb(
    {
      lessons: [{ id: LESSON }],
      progress: [],
      assignments: [{ id: A, lesson_id: LESSON, submission_type: "text", due_at: null, allow_late: true, is_published: true, lessons: { id: LESSON, status: "unlocked", course_id: "c1", courses: { is_published: true } } }],
      assignment_quizzes: [],
      submissions: [],
      submission_files: [],
    },
    [],
    { submissions: [["assignment_id", "user_id"]] },
  );
});

describe("markLessonComplete (access-2)", () => {
  it("marks a lecture the student may watch", async () => {
    expect(await markLessonComplete(LESSON)).toEqual({ ok: true, completed: true });
    expect(h.db.tables.progress[0]).toMatchObject({ user_id: "s1", lesson_id: LESSON, is_completed: true });
  });
  it("refuses (for good) when the assignment comes first", async () => {
    h.block.mockResolvedValue("needs_submission");
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: false });
    expect(h.db.tables.progress).toEqual([]);
  });
  it("a passing failure in the checks keeps the save for later (retry), never drops it", async () => {
    h.block.mockResolvedValue("retry");
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    h.block.mockResolvedValue("ok");
    h.access.mockResolvedValue({ ok: false, retry: true } as never);
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    h.access.mockRejectedValue(new Error("fetch failed"));
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: true });
    expect(h.db.tables.progress).toEqual([]);
  });
  it("refuses a readable lecture of a course they are not in", async () => {
    h.access.mockResolvedValue({ ok: false });
    expect(await markLessonComplete(LESSON)).toEqual({ ok: false, retry: false });
    expect(h.db.tables.progress).toEqual([]);
  });
});

describe("submissions: two saves at once (integrity-7)", () => {
  it("two first submissions at once make one row, the second becomes an update", async () => {
    const [a, b] = await Promise.all([submitTextAssignment(A, { error: null }, form("first")), submitTextAssignment(A, { error: null }, form("second"))]);
    expect(a).toEqual({ error: null });
    expect(b).toEqual({ error: null });
    expect(subs()).toHaveLength(1);
    expect(["first", "second"]).toContain(subs()[0].text_content);
  });
  it("submitWithFiles twice at once: one row, both answer its id", async () => {
    const [a, b] = await Promise.all([submitWithFiles(A, "n1", []), submitWithFiles(A, "n2", [])]);
    expect(a.error).toBeNull();
    expect(b.error).toBeNull();
    expect(subs()).toHaveLength(1);
    expect(a.submissionId).toBe(subs()[0].id);
    expect(b.submissionId).toBe(subs()[0].id);
  });
});

describe("submissions: graded in the meantime (integrity-8)", () => {
  /** Runs `change` right after the first submissions read answers (someone else writes in between). */
  const afterFirstRead = (change: () => void) => {
    const realFrom = h.db.from;
    let reads = 0;
    h.db.from = (t: string) => {
      const q = realFrom(t) as unknown as { then: (ok: (v: unknown) => unknown, bad?: unknown) => unknown };
      if (t === "submissions" && ++reads === 1) {
        const then = q.then.bind(q);
        q.then = (ok, bad) => then((v: unknown) => (change(), ok(v)), bad);
      }
      return q as never;
    };
  };
  const row = (status: string) => subs().push({ id: "sub1", assignment_id: A, user_id: "s1", status, text_content: "old" });

  it("a resubmission never undoes an approval given after the page was read", async () => {
    row("pending_review");
    // The admin approves between the student's read and write.
    afterFirstRead(() => (subs()[0] = { ...subs()[0], status: "approved" }));
    // Told why, in plain words (a 409 for the app), and the approval stands.
    expect((await submitTextAssignment(A, { error: null }, form("new"))).error).toMatch(/already been accepted and can't be edited/);
    expect(subs()[0]).toMatchObject({ status: "approved", text_content: "old" });
  });
  it("submitWithFiles edits only a pending one", async () => {
    row("pending_review");
    afterFirstRead(() => (subs()[0] = { ...subs()[0], status: "returned" }));
    expect((await submitWithFiles(A, "edit", [])).error).toMatch(/already been graded and can't be edited/);
    expect(subs()[0].status).toBe("returned");
  });
  it("unsubmit after a grade keeps the row and the stored files", async () => {
    row("pending_review");
    h.db.tables.submission_files.push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-x.pdf` });
    const realFrom = h.db.from;
    h.db.from = (t: string) => {
      const q = realFrom(t);
      if (t === "submission_files") subs()[0].status = "approved";
      return q;
    };
    expect((await unsubmitAssignment(A)).error).toMatch(/changed/);
    expect(subs()).toHaveLength(1);
    expect(h.db.tables.submission_files).toHaveLength(1);
    expect(h.removed).toEqual([]);
  });
  it("unsubmit of a pending one removes the row, then its files", async () => {
    row("pending_review");
    h.db.tables.submission_files.push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-x.pdf` });
    expect(await unsubmitAssignment(A)).toEqual({ error: null });
    expect(subs()).toEqual([]);
    expect(h.db.tables.submission_files).toEqual([]);
    expect(h.removed).toEqual([[`${A}/s1/1-x.pdf`]]);
  });
  it("unsubmit past the due time with no late work is refused and keeps everything; with late work it is allowed", async () => {
    row("pending_review");
    h.db.tables.submission_files.push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-x.pdf` });
    Object.assign(h.db.tables.assignments[0], { due_at: "2020-01-01T00:00:00Z", allow_late: false });
    expect((await unsubmitAssignment(A)).error).toBe("The due time has passed, so this can't be taken back. Your work is still handed in.");
    expect(subs()).toHaveLength(1);
    expect(h.db.tables.submission_files).toHaveLength(1);
    expect(h.removed).toEqual([]);
    Object.assign(h.db.tables.assignments[0], { allow_late: true });
    expect((await unsubmitAssignment(A)).error).toBeNull();
  });
  it("two unsubmits at once: one takes it back, the other is told it changed", async () => {
    row("pending_review");
    const [a, b] = await Promise.all([unsubmitAssignment(A), unsubmitAssignment(A)]);
    expect([a.error, b.error].filter((e) => e === null)).toHaveLength(1);
    expect(subs()).toEqual([]);
  });
});

/** The database fills resend_count with 0 on insert once the SQL step ran (the test store does not). */
function withCountDefault() {
  const realFrom = h.db.from;
  h.db.from = (t: string) => {
    const q = realFrom(t) as unknown as { insert: (v: Record<string, unknown> | Record<string, unknown>[]) => unknown };
    if (t === "submissions") {
      const ins = q.insert.bind(q);
      q.insert = (v) => ins(Array.isArray(v) ? v.map((x) => ({ resend_count: 0, ...x })) : { resend_count: 0, ...v });
    }
    return q as never;
  };
}

describe("patient details in a typed answer", () => {
  it("refused with the kind; false alarm sends it", async () => {
    const said = "A long talk with him.\nPhone 98765 43210";
    expect(await submitTextAssignment(A, { error: null }, form(said))).toEqual({ error: "Take out a phone number. Patients must not be named in your work.", patient: ["phone"] });
    expect(subs()).toHaveLength(0);
    const sure = form(said);
    sure.set("falseAlarm", "1");
    expect(await submitTextAssignment(A, { error: null }, sure)).toEqual({ error: null });
    expect(subs()[0].text_content).toBe(said);
  });
});

describe("lecture tasks (r12)", () => {
  const POST = "https://www.linkedin.com/posts/asha-rao_memory-activity-7273727372737273727-AbCd?utm_source=share";
  const CLEAN = "https://www.linkedin.com/posts/asha-rao_memory-activity-7273727372737273727-AbCd";
  const setTask = (over: Record<string, unknown>) => Object.assign(h.db.tables.assignments[0], over);
  const row = (status: string, over: Record<string, unknown> = {}) => subs().push({ id: "sub1", assignment_id: A, user_id: "s1", status, text_content: "old", ...over });

  it("P0: the hand-in is refused for a lecture the student may not watch, and nothing is written", async () => {
    h.may.mockResolvedValue(false);
    expect((await submitLinkAssignment(A, POST)).error).toBe("Not authorized.");
    expect(subs()).toEqual([]);
    h.may.mockResolvedValue("retry");
    expect((await submitLinkAssignment(A, POST)).error).toBe("Not authorized.");
  });
  it("a draft task, or a task of a locked (live) lecture, takes no hand-ins from students", async () => {
    setTask({ is_published: false, submission_type: "linkedin" });
    expect((await submitLinkAssignment(A, POST)).error).toBe("Not authorized.");
    setTask({ is_published: true, lessons: { id: LESSON, status: "live", course_id: "c1", courses: { is_published: true } } });
    expect((await submitLinkAssignment(A, POST)).error).toBe("Not authorized.");
  });

  it("link send stores the clean link, the key and the name, with the send time and late mark", async () => {
    setTask({ submission_type: "linkedin", due_at: "2020-01-01T00:00:00Z" });
    expect(await submitLinkAssignment(A, POST)).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ status: "pending_review", text_content: CLEAN, link_url: CLEAN, link_key: "li:7273727372737273727", link_handle: "asha-rao", is_late: true });
    expect(typeof subs()[0].submitted_at).toBe("string");
  });
  it("a bad link comes back as the plain sentence, nothing written", async () => {
    setTask({ submission_type: "linkedin" });
    expect((await submitLinkAssignment(A, "https://www.linkedin.com/")).error).toMatch(/not a post/);
    expect((await submitLinkAssignment(A, "https://example.org/my-post")).error).toMatch(/not a LinkedIn link/);
    expect(subs()).toEqual([]);
    // Refused by its address alone: the network is never used.
    expect(h.resolve).not.toHaveBeenCalled();
  });
  it("a clear post link never waits for the network", async () => {
    setTask({ submission_type: "linkedin" });
    for (const link of [POST, "https://www.linkedin.com/posts/asha-rao_activity-7273727372737273727-AbCd", "https://www.linkedin.com/comm/feed/update/urn:li:activity:7273727372737273727?midToken=x", "Check out this post on LinkedIn\nhttps://in.linkedin.com/feed/?highlightedUpdateUrns=urn%3Ali%3Aactivity%3A7273727372737273727"]) {
      h.db.tables.submissions.length = 0;
      expect(await submitLinkAssignment(A, link), link).toEqual({ error: null });
      expect(subs()[0], link).toMatchObject({ link_key: "li:7273727372737273727" });
    }
    expect(h.resolve).not.toHaveBeenCalled();
  });
  it("a short link is followed on the server and the post it leads to is stored", async () => {
    setTask({ submission_type: "linkedin" });
    h.resolve.mockResolvedValue({ outcome: "post", url: CLEAN, key: "li:7273727372737273727", handle: "asha-rao" });
    expect(await submitLinkAssignment(A, "My post: https://lnkd.in/dAbC123")).toEqual({ error: null });
    expect(h.resolve).toHaveBeenCalledWith("https://lnkd.in/dAbC123");
    expect(subs()[0]).toMatchObject({ status: "pending_review", text_content: CLEAN, link_url: CLEAN, link_key: "li:7273727372737273727", link_handle: "asha-rao" });
  });
  it("a short link is still accepted when LinkedIn is slow or shut: kept as pasted, for the reviewer to open", async () => {
    setTask({ submission_type: "linkedin" });
    for (const why of ["network", "status_999", "sign_in_page", "slow", "private_address"]) {
      h.db.tables.submissions.length = 0;
      h.resolve.mockResolvedValue({ outcome: "undecided", why });
      expect(await submitLinkAssignment(A, "https://lnkd.in/dAbC123?trk=x"), why).toEqual({ error: null });
      expect(subs()[0], why).toMatchObject({ status: "pending_review", text_content: "https://lnkd.in/dAbC123", link_url: "https://lnkd.in/dAbC123", link_key: "li:short:dAbC123", link_handle: null });
    }
  });
  it("a LinkedIn short link is taken even when it leads somewhere else: the reviewer opens it", async () => {
    setTask({ submission_type: "linkedin" });
    h.resolve.mockResolvedValue({ outcome: "refuse", message: "This short link does not lead to a LinkedIn post. Open your post, tap the three dots, choose Copy link to post, and paste that.", why: "left_linkedin" });
    expect(await submitLinkAssignment(A, "https://lnkd.in/abc")).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: "https://lnkd.in/abc" });
  });
  it("switch off (the default): short and unknown LinkedIn links are accepted as pasted and nothing is looked up", async () => {
    setTask({ submission_type: "linkedin" });
    h.follow = false;
    h.resolve.mockResolvedValue({ outcome: "refuse", message: "must not be asked", why: "x" });
    for (const [link, url, key] of [
      ["My post: https://lnkd.in/dAbC123", "https://lnkd.in/dAbC123", "li:short:dAbC123"],
      ["https://lnkd.in/p/dBrtgGEq", "https://lnkd.in/p/dBrtgGEq", "li:short:p/dBrtgGEq"],
      ["https://www.linkedin.com/shorts/abc123?utm_source=share", "https://www.linkedin.com/shorts/abc123", "li:path:/shorts/abc123"],
      ["https://www.linkedin.com/posts/asha-rao_my-post", "https://www.linkedin.com/posts/asha-rao_my-post", "li:path:/posts/asha-rao_my-post"],
    ]) {
      h.db.tables.submissions.length = 0;
      expect(await submitLinkAssignment(A, link), link).toEqual({ error: null });
      expect(subs()[0], link).toMatchObject({ status: "pending_review", text_content: url, link_url: url, link_key: key, link_handle: null });
    }
    expect(h.resolve).not.toHaveBeenCalled();
    expect(h.limit).not.toHaveBeenCalled();
    // Clear posts and plain refusals are the same with the switch off.
    h.db.tables.submissions.length = 0;
    expect(await submitLinkAssignment(A, POST)).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: CLEAN });
    // Every LinkedIn link is taken (owner, 25 Dec 2026).
    h.db.tables.submissions.length = 0;
    expect(await submitLinkAssignment(A, "https://www.linkedin.com/in/asha-rao")).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: "https://www.linkedin.com/in/asha-rao" });
  });
  it("a student who may no longer send is told so before any lookup", async () => {
    setTask({ submission_type: "linkedin" });
    row("approved");
    const locked = await submitLinkAssignment(A, "https://lnkd.in/dAbC123");
    expect(locked.error).toBeTruthy();
    setTask({ submission_type: "linkedin", due_at: "2020-01-01T00:00:00Z", allow_late: false });
    h.db.tables.submissions.length = 0;
    expect((await submitLinkAssignment(A, "https://lnkd.in/dAbC123")).error).toBeTruthy();
    expect(h.resolve).not.toHaveBeenCalled();
    expect(h.limit).not.toHaveBeenCalled();
  });
  it("lookups are limited for each student; past the limit the link is kept as pasted, never refused", async () => {
    setTask({ submission_type: "linkedin" });
    h.limit.mockResolvedValue(false);
    expect(await submitLinkAssignment(A, "https://lnkd.in/dAbC123")).toEqual({ error: null });
    expect(h.limit).toHaveBeenCalledWith("task-link-lookup:s1", 6);
    expect(h.resolve).not.toHaveBeenCalled();
    expect(subs()[0]).toMatchObject({ status: "pending_review", link_url: "https://lnkd.in/dAbC123", link_key: "li:short:dAbC123" });
    // A clear post link does not touch the limit at all.
    h.db.tables.submissions.length = 0;
    h.limit.mockClear();
    expect(await submitLinkAssignment(A, POST)).toEqual({ error: null });
    expect(h.limit).not.toHaveBeenCalled();
  });
  it("the old app's text box takes a short link the same way", async () => {
    setTask({ submission_type: "linkedin" });
    h.resolve.mockResolvedValue({ outcome: "post", url: CLEAN, key: "li:7273727372737273727", handle: "asha-rao" });
    expect(await submitTextAssignment(A, { error: null }, form("lnkd.in/dAbC123"))).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: CLEAN });
  });
  it("an any-site link task never uses the network, short link or not", async () => {
    setTask({ submission_type: "link" });
    expect(await submitLinkAssignment(A, "https://lnkd.in/dAbC123")).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: "https://lnkd.in/dAbC123" });
    expect(h.resolve).not.toHaveBeenCalled();
  });
  it("change a sent link, counted as a change", async () => {
    setTask({ submission_type: "linkedin" });
    row("pending_review", { resend_count: 0 });
    expect(await submitLinkAssignment(A, "https://www.linkedin.com/feed/update/urn:li:activity:7273727372737273728")).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_key: "li:7273727372737273728", resend_count: 1, status: "pending_review" });
  });
  it("do it again: the student sends again even with 'never', and it waits for review", async () => {
    setTask({ submission_type: "linkedin", resubmit: "never", due_at: "2020-01-01T00:00:00Z", allow_late: false });
    row("redo", { feedback: "Make it public." });
    expect(await submitLinkAssignment(A, POST)).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ status: "pending_review", link_url: CLEAN });
  });
  it("accepted and rejected are locked", async () => {
    setTask({ submission_type: "linkedin" });
    row("approved");
    expect((await submitLinkAssignment(A, POST)).error).toMatch(/accepted and can't be edited/);
    subs()[0].status = "rejected";
    expect((await submitLinkAssignment(A, POST)).error).toMatch(/can't be edited/);
    expect(subs()[0].text_content).toBe("old");
  });
  it("closed: past due with no late work", async () => {
    setTask({ submission_type: "linkedin", due_at: "2020-01-01T00:00:00Z", allow_late: false });
    expect((await submitLinkAssignment(A, POST)).error).toBe("The due time has passed.");
  });
  it("older app builds: a link typed into /text on a LinkedIn task is checked and stored as a link", async () => {
    setTask({ submission_type: "linkedin" });
    expect(await submitTextAssignment(A, { error: null }, form(POST))).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ text_content: CLEAN, link_url: CLEAN });
    subs().length = 0;
    expect((await submitTextAssignment(A, { error: null }, form("I wrote about memory"))).error).toMatch(/not a link/);
  });
  it("before the SQL step: link columns missing (42703), the link is still saved in text_content", async () => {
    setTask({ submission_type: "linkedin" });
    const realFrom = h.db.from;
    h.db.from = (t: string) => {
      const q = realFrom(t) as unknown as { update: (v: Record<string, unknown>) => unknown };
      const upd = q.update.bind(q);
      q.update = (v: Record<string, unknown>) => {
        if ("link_url" in v || "resend_count" in v) {
          const fail: Record<string, unknown> = {};
          for (const m of ["eq", "in", "select"]) fail[m] = () => fail;
          fail.then = (ok: (x: unknown) => unknown) => Promise.resolve({ data: null, error: { code: "42703", message: "column link_url does not exist" } }).then(ok);
          return fail;
        }
        return upd(v);
      };
      return q as never;
    };
    expect(await submitLinkAssignment(A, POST)).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ text_content: CLEAN, status: "pending_review" });
    expect(subs()[0].link_url).toBeUndefined();
  });
  it("written task: word limits", async () => {
    setTask({ submission_type: "text", min_words: 3, max_words: 5 });
    expect((await submitTextAssignment(A, { error: null }, form("too short"))).error).toMatch(/Write a little more/);
    expect((await submitTextAssignment(A, { error: null }, form("one two three four five six"))).error).toMatch(/too long/);
    expect(await submitTextAssignment(A, { error: null }, form("one two three"))).toEqual({ error: null });
  });
  it("custom task: a link when only a link fits, else text; files only when ticked", async () => {
    setTask({ submission_type: "custom,text,link" });
    expect(await submitTextAssignment(A, { error: null }, form("https://medium.com/@asha/post-1"))).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ link_url: "https://medium.com/@asha/post-1" });
    expect((await submitWithFiles(A, "", [])).error).toBe("This task does not take a file.");
  });
  it("resubmit once: one change, then locked; never: no change", async () => {
    withCountDefault();
    setTask({ submission_type: "text", resubmit: "once" });
    expect(await submitTextAssignment(A, { error: null }, form("first"))).toEqual({ error: null });
    expect(await submitTextAssignment(A, { error: null }, form("second"))).toEqual({ error: null });
    expect((await submitTextAssignment(A, { error: null }, form("third"))).error).toMatch(/already changed this task once/);
    setTask({ resubmit: "never" });
    subs().length = 0;
    expect(await submitTextAssignment(A, { error: null }, form("first"))).toEqual({ error: null });
    expect((await submitTextAssignment(A, { error: null }, form("second"))).error).toMatch(/already sent/);
    expect((await unsubmitAssignment(A)).error).toMatch(/can't be taken back/);
  });

  describe("quiz", () => {
    const key = [
      { id: "q1", q: "A?", options: ["x", "y"], answer: 1, why: "y" },
      { id: "q2", q: "B?", options: ["x", "y", "z"], answer: 2 },
    ];
    beforeEach(() => {
      withCountDefault();
      setTask({ submission_type: "quiz", max_marks: 10 });
      h.db.tables.assignment_quizzes.push({ assignment_id: A, questions: key });
    });
    it("under 'once', two second attempts sent at the same time: one is marked, the other is told it was already taken", async () => {
      setTask({ resubmit: "once" });
      await submitQuizAssignment(A, [0, 0]);
      expect(subs()[0]).toMatchObject({ score: 0, resend_count: 0 });
      const [a, b] = await Promise.all([submitQuizAssignment(A, [1, 2]), submitQuizAssignment(A, [1, 0])]);
      const wins = [a, b].filter((r) => r.error === null);
      expect(wins).toHaveLength(1);
      expect([a, b].find((r) => r.error !== null)).toEqual({ error: "You have already taken this quiz, so it can't be edited." });
      expect(subs()).toHaveLength(1);
      expect(subs()[0].resend_count).toBe(1);
      expect(subs()[0].score).toBe(wins[0].result!.marks);
      expect((await submitQuizAssignment(A, [1, 2])).error).toMatch(/already taken this quiz/);
    });
    it("two first attempts at the same time: one row, one marking", async () => {
      const [a, b] = await Promise.all([submitQuizAssignment(A, [1, 2]), submitQuizAssignment(A, [0, 0])]);
      expect([a, b].filter((r) => r.error === null)).toHaveLength(1);
      expect([a, b].find((r) => r.error !== null)?.error).toMatch(/already taken this quiz/);
      expect(subs()).toHaveLength(1);
    });
    it("a write the database step is missing for tells the student only to try again", async () => {
      const realFrom = h.db.from;
      h.db.from = (t: string) => {
        const q = realFrom(t) as unknown as { insert: (v: unknown) => unknown };
        if (t === "submissions") q.insert = () => ({ select: () => ({ maybeSingle: () => Promise.resolve({ data: null, error: { code: "42703", message: "column quiz_answers does not exist" } }) }) });
        return q as never;
      };
      expect((await submitQuizAssignment(A, [1, 2])).error).toBe("Could not save your submission. Try again.");
    });
    it("marked on the server, saved as accepted with marks", async () => {
      expect(await submitQuizAssignment(A, [1, 0])).toEqual({ error: null, result: { right: 1, total: 2, marks: 5 } });
      expect(subs()[0]).toMatchObject({ status: "approved", score: 5, quiz_answers: { picks: [1, 0], right: 1, total: 2 } });
    });
    it("one attempt by default", async () => {
      await submitQuizAssignment(A, [1, 2]);
      expect((await submitQuizAssignment(A, [0, 0])).error).toMatch(/already taken this quiz/);
    });
    it("bad picks, typed text and files are refused", async () => {
      expect((await submitQuizAssignment(A, [7, 0])).error).toMatch(/Answer every question/);
      expect((await submitTextAssignment(A, { error: null }, form("y"))).error).toMatch(/quiz/);
      expect((await submitWithFiles(A, "", [])).error).toMatch(/quiz/);
      expect(subs()).toEqual([]);
    });
    it("no saved questions: not ready", async () => {
      h.db.tables.assignment_quizzes.length = 0;
      expect((await submitQuizAssignment(A, [1, 0])).error).toBe("This quiz is not ready yet.");
    });
  });

  describe("file hand-ins are all or nothing", () => {
    const f = (n: string) => ({ path: `${A}/s1/1-${n}`, name: n });
    beforeEach(() => setTask({ submission_type: "file" }));
    it("a file that did not land: nothing is written", async () => {
      h.verified.mockImplementation(async (_b: string, p: string) => (p.endsWith("b.pdf") ? null : 10));
      expect((await submitWithFiles(A, "", [f("a.pdf"), f("b.pdf")])).error).toMatch(/"b.pdf" did not finish uploading/);
      expect(subs()).toEqual([]);
      expect(h.db.tables.submission_files).toEqual([]);
    });
    it("all files land: one row each", async () => {
      expect((await submitWithFiles(A, "n", [f("a.pdf"), f("b.pdf")])).error).toBeNull();
      expect(h.db.tables.submission_files.map((r) => r.original_name)).toEqual(["a.pdf", "b.pdf"]);
    });
    it("the file rows fail: a hand-in this send created is taken away again", async () => {
      const realFrom = h.db.from;
      h.db.from = (t: string) => {
        const q = realFrom(t) as unknown as { insert: (v: unknown) => unknown };
        if (t === "submission_files") q.insert = () => Promise.resolve({ data: null, error: { code: "23502", message: "null value" } });
        return q as never;
      };
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBe("Your files were not saved. Try again.");
      expect(subs()).toEqual([]);
    });
    it("a change after Do it again whose file rows fail: the hand-in stays as it was and the uploads are removed", async () => {
      row("redo", { submitted_at: "2026-12-01T00:00:00Z", feedback: "Add the slides." });
      const realFrom = h.db.from;
      h.db.from = (t: string) => {
        const q = realFrom(t) as unknown as { insert: (v: unknown) => unknown };
        if (t === "submission_files") q.insert = () => ({ select: () => Promise.resolve({ data: null, error: { code: "23502", message: "null value" } }) });
        return q as never;
      };
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBe("Your files were not saved. Try again.");
      expect(subs()[0]).toMatchObject({ status: "redo", submitted_at: "2026-12-01T00:00:00Z" });
      expect(h.db.tables.submission_files).toEqual([]);
      expect(h.removed).toEqual([[`${A}/s1/1-a.pdf`]]);
    });
    it("a change whose status flip is refused takes its new file rows and uploads away again", async () => {
      row("pending_review");
      // The reviewer accepts it between the file rows going in and the status flip.
      const realFrom = h.db.from;
      h.db.from = (t: string) => {
        const q = realFrom(t);
        if (t === "submissions" && h.db.tables.submission_files.length > 0) subs()[0].status = "approved";
        return q;
      };
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toMatch(/accepted and can't be edited/);
      expect(subs()[0].status).toBe("approved");
      expect(h.db.tables.submission_files).toEqual([]);
      expect(h.removed).toEqual([[`${A}/s1/1-a.pdf`]]);
    });
    it("a change whose hand-in is taken back in another tab meanwhile: refused, no new hand-in, uploads removed", async () => {
      row("pending_review");
      // The student takes it back in another tab right after the file rows go in.
      const realFrom = h.db.from;
      h.db.from = (t: string) => {
        const q = realFrom(t);
        if (t === "submissions" && h.db.tables.submission_files.length > 0) {
          h.db.tables.submissions = [];
          h.db.tables.submission_files = [];
        }
        return q;
      };
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toMatch(/changed in the meantime/);
      expect(subs()).toEqual([]);
      expect(h.db.tables.submission_files).toEqual([]);
      expect(h.removed).toEqual([[`${A}/s1/1-a.pdf`]]);
    });
    it("a change after Do it again with files: rows go in, then it waits for review", async () => {
      row("redo");
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBeNull();
      expect(subs()[0].status).toBe("pending_review");
      expect(h.db.tables.submission_files).toHaveLength(1);
    });
    it("a link task takes no files", async () => {
      setTask({ submission_type: "linkedin" });
      expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toMatch(/takes a link/);
    });

    describe("changing sent files in place (edit)", () => {
      const files = () => h.db.tables.submission_files;
      const old = (id: string, n: string) => files().push({ id, submission_id: "sub1", storage_path: `${A}/s1/0-${n}`, original_name: n });
      const names = () => files().map((r) => r.original_name);
      beforeEach(() => {
        row("pending_review", { note: "first note", resend_count: 0 });
        old("f1", "one.pdf");
        old("f2", "two.pdf");
      });
      it("replaces the files taken out, keeps the others, and saves the note", async () => {
        expect((await submitWithFiles(A, "new note", [f("three.pdf")], { keep: ["f2"] })).error).toBeNull();
        expect(names()).toEqual(["two.pdf", "three.pdf"]);
        expect(subs()).toHaveLength(1);
        expect(subs()[0]).toMatchObject({ id: "sub1", note: "new note", status: "pending_review" });
        expect(h.removed).toEqual([[`${A}/s1/0-one.pdf`]]);
      });
      it("only the note changes: no upload needed, every file stays", async () => {
        expect((await submitWithFiles(A, "better note", [], { keep: ["f1", "f2"] })).error).toBeNull();
        expect(names()).toEqual(["one.pdf", "two.pdf"]);
        expect(subs()[0].note).toBe("better note");
        expect(h.removed).toEqual([]);
      });
      it("never leaves a hand-in without a file", async () => {
        expect((await submitWithFiles(A, "", [], { keep: [] })).error).toBe("Add a file before you send.");
        expect(names()).toEqual(["one.pdf", "two.pdf"]);
        expect(subs()[0].note).toBe("first note");
      });
      it("'change once': files can be replaced one time, then the next change is refused and nothing is lost", async () => {
        setTask({ submission_type: "file", resubmit: "once" });
        expect((await submitWithFiles(A, "n", [f("three.pdf")], { keep: [] })).error).toBeNull();
        expect(names()).toEqual(["three.pdf"]);
        expect(subs()[0].resend_count).toBe(1);
        h.removed = [];
        expect((await submitWithFiles(A, "n", [f("four.pdf")], { keep: [] })).error).toMatch(/already changed this task once/);
        expect(names()).toEqual(["three.pdf"]);
        // Only the upload that was refused goes.
        expect(h.removed).toEqual([[`${A}/s1/1-four.pdf`]]);
      });
      it("past the due time with no late work: refused, the sent files and note stay", async () => {
        setTask({ submission_type: "file", due_at: "2020-01-01T00:00:00Z", allow_late: false });
        expect((await submitWithFiles(A, "x", [f("three.pdf")], { keep: [] })).error).toBe("The due time has passed.");
        expect(names()).toEqual(["one.pdf", "two.pdf"]);
        expect(subs()[0].note).toBe("first note");
      });
      it("the save fails: what was sent stays as it was", async () => {
        const realFrom = h.db.from;
        h.db.from = (t: string) => {
          const q = realFrom(t);
          if (t === "submissions" && files().length > 2) subs()[0].status = "approved";
          return q;
        };
        expect((await submitWithFiles(A, "x", [f("three.pdf")], { keep: [] })).error).toMatch(/accepted/);
        expect(names()).toEqual(["one.pdf", "two.pdf"]);
        expect(h.removed).toEqual([[`${A}/s1/1-three.pdf`]]);
      });
      it("taken back on the phone meanwhile: told to reload, no new hand-in without the kept files", async () => {
        h.db.tables.submissions = [];
        h.db.tables.submission_files = [];
        expect((await submitWithFiles(A, "x", [], { keep: ["f1"] })).error).toMatch(/changed in the meantime/);
        expect(subs()).toEqual([]);
      });
      it("the app (no edit) still only adds files", async () => {
        expect((await submitWithFiles(A, "", [f("three.pdf")])).error).toBeNull();
        expect(names()).toEqual(["one.pdf", "two.pdf", "three.pdf"]);
      });
    });

    describe("the same send arriving twice (upload completion is safe to repeat)", () => {
      const paths = () => h.db.tables.submission_files.map((r) => r.storage_path);
      it("sent again after a lost answer: same answer, one row per file, not counted as a change, no upload removed", async () => {
        const first = await submitWithFiles(A, "n", [f("a.pdf"), f("b.pdf")]);
        const again = await submitWithFiles(A, "n", [f("a.pdf"), f("b.pdf")]);
        expect(first.error).toBeNull();
        expect(again).toEqual({ error: null, submissionId: first.submissionId });
        expect(paths()).toEqual([`${A}/s1/1-a.pdf`, `${A}/s1/1-b.pdf`]);
        expect(subs()).toHaveLength(1);
        expect(Number(subs()[0].resend_count ?? 0)).toBe(0);
        expect(h.removed).toEqual([]);
      });
      it("sent again when the task takes no changes: still the first answer, never an error for work that was saved", async () => {
        setTask({ submission_type: "file", resubmit: "never" });
        expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBeNull();
        expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBeNull();
        expect(paths()).toEqual([`${A}/s1/1-a.pdf`]);
        expect(h.removed).toEqual([]);
      });
      it("a double tap (two at once): one hand-in, each file once, and the files stay in storage", async () => {
        const [a, b] = await Promise.all([submitWithFiles(A, "", [f("a.pdf"), f("b.pdf")]), submitWithFiles(A, "", [f("a.pdf"), f("b.pdf")])]);
        expect(a.error).toBeNull();
        expect(b.error).toBeNull();
        expect(subs()).toHaveLength(1);
        expect([...paths()].sort()).toEqual([`${A}/s1/1-a.pdf`, `${A}/s1/1-b.pdf`]);
        expect(h.removed).toEqual([]);
      });
      it("a double tap with the one-file-once rule in the database: the second is told it worked, nothing is taken away", async () => {
        h.db.unique.submission_files = [["submission_id", "storage_path"]];
        const [a, b] = await Promise.all([submitWithFiles(A, "", [f("a.pdf")]), submitWithFiles(A, "", [f("a.pdf")])]);
        expect([a.error, b.error]).toEqual([null, null]);
        expect(subs()).toHaveLength(1);
        expect(paths()).toEqual([`${A}/s1/1-a.pdf`]);
        expect(h.removed).toEqual([]);
      });
      it("a change with a new file keeps the earlier ones and adds only the new one", async () => {
        await submitWithFiles(A, "", [f("a.pdf")]);
        expect((await submitWithFiles(A, "", [f("a.pdf"), f("c.pdf")])).error).toBeNull();
        expect(paths()).toEqual([`${A}/s1/1-a.pdf`, `${A}/s1/1-c.pdf`]);
      });
      it("storage cannot be asked: a plain try again, nothing written and no upload removed", async () => {
        h.storageDown = true;
        expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBe("Your files could not be checked just now. They are kept. Try again in a moment.");
        expect(subs()).toEqual([]);
        expect(h.removed).toEqual([]);
        h.storageDown = false;
        expect((await submitWithFiles(A, "", [f("a.pdf")])).error).toBeNull();
      });
    });
  });
});

describe("after Do it again", () => {
  const OLD = "2026-12-01T10:00:00Z";
  const REDO = "2026-12-02T10:00:00Z";
  const NEW = "2026-12-03T10:00:00Z";
  const files = () => h.db.tables.submission_files;
  beforeEach(() => {
    h.db.tables.assignments[0].submission_type = "file";
    subs().push({ id: "sub1", assignment_id: A, user_id: "s1", status: "redo", redo_count: 1, reviewed_at: REDO, feedback: "Add the slides." });
    files().push({ id: "f1", submission_id: "sub1", storage_path: `${A}/s1/1-old.pdf`, original_name: "old.pdf", created_at: OLD });
  });
  it("the new file is the new try, the old one stays as the earlier try", async () => {
    expect((await submitWithFiles(A, "", [{ path: `${A}/s1/2-new.pdf`, name: "new.pdf" }])).error).toBeNull();
    files()[1].created_at = NEW;
    expect(files().map((f) => f.original_name)).toEqual(["old.pdf", "new.pdf"]);
    const v = submissionView({ ...(subs()[0] as never as SubRow), submission_files: files() as never });
    expect([v.files.map((f) => f.name), v.earlierFiles.map((f) => f.name)]).toEqual([["new.pdf"], ["old.pdf"]]);
    // Once it is decided, the history still tells the tries apart.
    const done = submissionView({ ...(subs()[0] as never as SubRow), status: "approved", reviewed_at: "2026-12-04T10:00:00Z", submission_files: files() as never, decisions: [{ at: "2026-12-04T10:00:00Z", decision: "accepted", note: null }, { at: REDO, decision: "redo", note: "Add the slides." }] });
    expect(done.files.map((f) => f.name)).toEqual(["new.pdf"]);
    expect(done.earlier).toEqual([{ at: REDO, decision: "redo", note: "Add the slides." }]);
  });
  it("sending nothing new is not a new try", async () => {
    expect((await submitWithFiles(A, "", [])).error).toBe("Add a file before you send.");
    expect(subs()[0].status).toBe("redo");
  });
  it("taking the new try back keeps the earlier one, with the note", async () => {
    subs()[0].status = "pending_review";
    files().push({ id: "f2", submission_id: "sub1", storage_path: `${A}/s1/2-new.pdf`, original_name: "new.pdf", created_at: NEW });
    expect(await unsubmitAssignment(A)).toEqual({ error: null });
    expect(subs()[0]).toMatchObject({ status: "redo", feedback: "Add the slides." });
    expect(files().map((f) => f.id)).toEqual(["f1"]);
    expect(h.removed).toEqual([[`${A}/s1/2-new.pdf`]]);
  });
  it("changing the new try never takes a file of the earlier one", async () => {
    subs()[0].status = "pending_review";
    files().push({ id: "f2", submission_id: "sub1", storage_path: `${A}/s1/2-new.pdf`, original_name: "new.pdf", created_at: NEW });
    expect((await submitWithFiles(A, "", [{ path: `${A}/s1/3-better.pdf`, name: "better.pdf" }], { keep: [] })).error).toBeNull();
    expect(files().map((f) => f.original_name)).toEqual(["old.pdf", "better.pdf"]);
  });
});
