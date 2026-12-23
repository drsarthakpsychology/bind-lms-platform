import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { STUDENT_ID, appReq, noParams, profileRow, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ map: vi.fn(), session: vi.fn(), answer: vi.fn() }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/learn/model/server", () => ({ loadStudentMap: h.map, loadPracticeSession: h.session }));
vi.mock("@/app/(dashboard)/study/map/actions", () => ({ answerPractice: h.answer }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { BANK } from "@/lib/learn/model/topics";
import { GET as getMap } from "./study/map/route";
import { GET as getRound } from "./study/map/practice/route";
import { POST as answer } from "./study/map/practice/answers/route";
import { GET as getWall } from "./wall/route";
import { POST as wallWrite } from "./wall/[...rest]/route";

beforeEach(() => {
  resetGuard({});
  clearDeviceCache();
  h.map.mockReset();
  h.session.mockReset();
  h.answer.mockReset();
});

const emptyMap = { topics: [{ id: "mood", title: "Mood", href: "/study/mood", practised: 0, cells: [{ skill: "mood:recognise", competency: "recognise", label: "Spot it", hasItems: true, state: "shaky", n: 4, p: 0.4 }] }], graded: 4, calibrated: false, confusions: [{ a: "Mania", b: "Hypomania", n: 2, lastAt: "", skill: "mood:differentiate", score: 1 }], weak: [{ skill: "mood:recognise", topic: "mood", label: "Mood · Spot it", state: "shaky", p: 0.4, n: 4, lastAt: null, href: "/study/mood", practiceHref: "/study/map/practice?topic=mood" }], due: 3, placement: null };

describe("GET /study/map", () => {
  it("answers the website's map in the contract shape", async () => {
    h.map.mockResolvedValue(emptyMap);
    const r = await read(await getMap(appReq("/study/map"), noParams));
    expect(r.ok).toBe(true);
    expect(h.map).toHaveBeenCalledWith(STUDENT_ID, expect.any(Object));
    expect(r.data).toMatchObject({ learner: true, due: 3, calibrated: false, topics: [{ id: "mood", cells: [{ state: "shaky", p: 0.4 }] }] });
    expect(r.data.answersToCalibrate).toBeGreaterThan(0);
    expect(r.data.states.map((s: { key: string }) => s.key)).toEqual(["new", "learning", "shaky", "mastered", "decaying"]);
    expect(r.data.skills).toHaveLength(7);
    // No website paths leak to the app except inside targets.
    expect(JSON.stringify(r.data)).not.toMatch(/practiceHref/);
  });

  it("is closed while the learn flag is not unlocked, and for lectures-only accounts", async () => {
    G.flags = { learn: "live" };
    expect((await read(await getMap(appReq("/study/map"), noParams))).error?.code).toBe("feature_locked");
    G.flags = { learn: "unlocked" };
    G.db.tables.profiles[0] = profileRow({ scope: "lectures_only" });
    expect((await read(await getMap(appReq("/study/map"), noParams))).error?.code).toBe("scope");
  });
});

describe("map practice", () => {
  it("gives a round with answers and explanations, and a known topic only", async () => {
    const mcq = BANK.find((b) => b.item.kind === "mcq")!;
    h.session.mockResolvedValue({ picked: [{ id: mcq.item.id }, { id: "nope" }], round: "r1" });
    const r = await read(await getRound(appReq("/study/map/practice?topic=not-a-topic"), noParams));
    expect(r.ok).toBe(true);
    expect(h.session).toHaveBeenCalledWith(STUDENT_ID, null);
    expect(r.data).toMatchObject({ title: "Mixed practice", topic: null, round: "r1", saving: true });
    expect(r.data.questions).toHaveLength(1);
    expect(r.data.questions[0]).toMatchObject({ id: mcq.item.id, kind: "mcq" });
    expect(typeof r.data.questions[0].answer).toBe("number");
  });

  it("grades and saves an answer through the website's answerPractice", async () => {
    const item = BANK[0]!.item.id;
    h.answer.mockResolvedValue({ ok: true, saved: true });
    const r = await read(await answer(appReq("/study/map/practice/answers", { method: "POST", body: { item, choice: 1, ms: 900 } }), noParams));
    expect(r.data).toEqual({ ok: true, saved: true });
    expect(h.answer).toHaveBeenCalledWith({ item, choice: 1, ms: 900 }, null);
    expect(G.limits).toContain(`app:mapanswer:${STUDENT_ID}`);
    const bad = await read(await answer(appReq("/study/map/practice/answers", { method: "POST", body: { item: "zzz", choice: 1 } }), noParams));
    expect(bad.error?.code).toBe("not_found");
  });
});

describe("class wall, closed on 23 Dec 2026 (installed apps still ask)", () => {
  it("answers an empty wall and writes nothing", async () => {
    expect((await read(await getWall(appReq("/wall"), noParams))).data).toEqual({ posts: [] });
    const r = await read(await wallWrite(appReq("/wall/posts", { method: "POST", body: { content: "Hello" } }), { params: Promise.resolve({ rest: ["posts"] }) }));
    expect(r.error?.code).toBe("unavailable");
    expect(r.error?.message).toMatch(/closed/);
    expect(G.db.tables.wall_posts ?? []).toEqual([]);
  });
});
