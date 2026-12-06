import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { STUDENT_ID, appReq, noParams, params, read } from "@/lib/app-api/test-kit";

/* An in-memory answer history (tool "testing"), as in the website's actions test. */
const h = vi.hoisted(() => ({ store: new Map<string, boolean | null>(), writeFails: false }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/history/server", () => ({
  recordFirst: async (_u: string, _t: string, item: string, correct: boolean | null) => {
    if (h.writeFails) return "failed";
    if (h.store.has(item)) return "exists";
    h.store.set(item, correct);
    return "inserted";
  },
  loadHistory: async (_u: string, _t: string, items?: string[]) => {
    const map = new Map<string, { item: string; ok: boolean | null }>();
    for (const i of items ?? [...h.store.keys()]) if (h.store.has(i)) map.set(i, { item: i, ok: h.store.get(i)! });
    return { ready: true, map };
  },
}));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { findProtocol, TOOLS } from "@/lib/testing/tools";
import { allKeyed, convertSheet, scoreSheet } from "@/lib/testing/score";
import { GET as home } from "./route";
import { GET as tool } from "./tools/[id]/route";
import { POST as adminCheck } from "./tools/[id]/check/route";
import { POST as step } from "./cases/[id]/[action]/route";

const ID = "phq9-neha";
const f = () => findProtocol(ID)!;
const scoreRight = () => Object.fromEntries(allKeyed(scoreSheet(f().tool, f().protocol)).map((k) => [k.id, k.answer]));
const convRight = () => Object.fromEntries(convertSheet(f().tool, f().protocol).fields.map((k) => [k.id, k.answer]));
const post = async (action: string, body: unknown, id = ID) => read(await step(appReq(`/testing/cases/${id}/${action}`, { body }), params({ id, action })));

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  G.flags = { learn: "unlocked", testing_lab: "unlocked" };
  h.store.clear();
  h.writeFails = false;
});

describe("Testing Lab in the app", () => {
  it("is closed while the testing_lab switch is off or only shown", async () => {
    G.flags = { learn: "unlocked", osce: "unlocked", testing_lab: "off" };
    expect((await read(await home(appReq("/testing"), noParams))).ok).toBe(false);
    G.flags = { learn: "unlocked", testing_lab: "live" };
    expect((await post("score", { given: {} })).ok).toBe(false);
  });

  it("lists only the tools that are on, with no keys, and this student's progress", async () => {
    const r = await read(await home(appReq("/testing"), noParams));
    expect(r.data.tools.map((t: { id: string }) => t.id)).toEqual(TOOLS.map((t) => t.id));
    expect(r.data.tools.some((t: { id: string }) => t.id === "audit")).toBe(false);
    expect(r.data.tools.every((t: { status: unknown }) => t.status === null)).toBe(true);
    await post("score", { given: {} });
    const again = await read(await home(appReq("/testing"), noParams));
    expect(again.data.tools.find((t: { id: string }) => t.id === "phq9").status).toBe("Started");
  });

  it("serves a tool's public sheets without answers, reasons or model paragraphs, and refuses AUDIT", async () => {
    const r = await read(await tool(appReq("/testing/tools/phq9"), params({ id: "phq9" })));
    const text = JSON.stringify(r.data);
    expect(r.data.tool.id).toBe("phq9");
    expect(text).not.toContain('"answer"');
    expect(text).not.toContain('"why"');
    expect(text).not.toContain(f().protocol.report.model.slice(0, 40));
    expect(r.data.marked).toEqual({});
    expect((await read(await tool(appReq("/testing/tools/audit"), params({ id: "audit" })))).error?.code).toBe("not_found");
    expect((await read(await adminCheck(appReq("/testing/tools/audit/check", { body: { answers: {} } }), params({ id: "audit" })))).error?.code).toBe("not_found");
    expect((await post("score", { given: {} }, "audit-anil")).error?.code).toBe("not_found");
  });

  it("marks the administration checks and keeps the first try", async () => {
    const first = await read(await adminCheck(appReq("/testing/tools/phq9/check", { body: { answers: {} } }), params({ id: "phq9" })));
    expect(first.data).toMatchObject({ passed: false, practice: false });
    expect(first.data.rows[0].why).toBeTruthy();
    const again = await read(await adminCheck(appReq("/testing/tools/phq9/check", { body: { answers: { "phq9-a1": "b", "phq9-a2": "b", "phq9-a3": "a", "phq9-a4": "b" } } }), params({ id: "phq9" })));
    expect(again.data).toMatchObject({ passed: true, practice: true });
    expect(h.store.get("phq9:admin")).toBe(false);
    const t = await read(await tool(appReq("/testing/tools/phq9"), params({ id: "phq9" })));
    expect(t.data.marked).toEqual({ "phq9:admin": false });
  });

  it("walks a case in order with the same marking as the website: locked until the step before is marked", async () => {
    expect((await post("convert", { given: {} })).data).toEqual({ locked: true });
    expect((await post("open", { step: "interpret" })).data).toEqual({ locked: true });
    expect((await post("interpret", { choice: "b" })).data).toEqual({ locked: true });
    expect((await post("report", { text: "A paragraph." })).data).toEqual({ locked: true });

    const s = await post("score", { given: scoreRight() });
    expect(s.data.result.passed).toBe(true);
    expect(s.data.next.fields.length).toBeGreaterThan(0);
    expect(JSON.stringify(s.data.next)).not.toContain('"answer"');
    expect((await post("open", { step: "convert" })).data).toHaveProperty("sheet");
    const c = await post("convert", { given: convRight() });
    expect(c.data.result.passed).toBe(true);
    expect(JSON.stringify(c.data.next)).not.toContain('"ok"');
    const i = await post("interpret", { choice: "b" });
    expect(i.data.ok).toBe(true);
    const r = await post("report", { text: f().protocol.report.model });
    expect(r.data.passed).toBe(true);
    expect(r.data.model).toBe(f().protocol.report.model);

    const t = await read(await tool(appReq("/testing/tools/phq9"), params({ id: "phq9" })));
    expect(Object.keys(t.data.marked).sort()).toEqual([`${ID}:convert`, `${ID}:interpret`, `${ID}:report`, `${ID}:score`]);
  });

  it("a failed history write does not lock the student out: the pass opens the next step", async () => {
    h.writeFails = true;
    const s = await post("score", { given: scoreRight() });
    const pass = s.data.result.pass as string;
    expect((await post("convert", { given: {} })).data).toEqual({ locked: true });
    expect((await post("convert", { given: convRight(), pass })).data.result.passed).toBe(true);
    expect((await post("interpret", { choice: "b", pass })).data).toEqual({ locked: true });
  });

  it("refuses bad bodies and unknown steps, and counts writes against the rate limit", async () => {
    expect((await post("score", { given: "x" })).error?.code).toBe("bad_request");
    expect((await post("report", { text: "x".repeat(5000) })).error?.code).toBe("bad_request");
    expect((await post("open", { step: "report" })).error?.code).toBe("bad_request");
    expect((await post("delete", {})).error?.code).toBe("not_found");
    G.limited.add(`app:testing:${STUDENT_ID}`);
    expect((await post("score", { given: {} })).error?.code).toBe("rate_limited");
  });
});
