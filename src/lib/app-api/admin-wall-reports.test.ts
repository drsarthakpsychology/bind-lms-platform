import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/insights/load", () => ({ LEARNING_CATALOG: [] }));
vi.mock("@/lib/insights/learning", () => ({ computeLearningInsights: () => ({}) }));
vi.mock("@/lib/learn/engine", () => ({ istToday: () => "2026-12-13" }));
vi.mock("@/lib/email/failed", () => ({ loadOpenFailures: async () => [] }));
vi.mock("@/lib/email/pace", () => ({ explainFailure: () => "" }));
vi.mock("@/lib/access/features", () => ({ FEATURES: [] }));
vi.mock("@/lib/flags", () => ({ readFlags: async () => ({}) }));
vi.mock("@/lib/practice/tools", () => ({ PRACTICE_TOOLS: [] }));
vi.mock("./admin", () => ({ realRoster: async () => [] }));
vi.mock("@/lib/db/all-rows", () => ({ allRows: async () => [], allRowsIn: async () => [] }));

import { wallReports } from "./admin-r2b";
import { reportLabel } from "@/app/(dashboard)/admin/wall-reports/report-label";

type Tables = Record<string, Record<string, unknown>[]>;
/** A small stand-in database. `wide: false` plays the case where the doubts SQL has not been run (the new columns are missing). */
function fake(tables: Tables, wide: boolean) {
  return {
    from: (t: string) => {
      let cols = "";
      const chain: Record<string, unknown> = {};
      const done = () => {
        if (t === "wall_reports" && !wide && /doubt_id/.test(cols)) return { data: null, error: { message: "column does not exist" } };
        return { data: tables[t] ?? [], error: null };
      };
      Object.assign(chain, { select: (c: string) => ((cols = c), chain), eq: () => chain, order: () => chain, limit: () => chain, in: () => chain, then: (r: (v: unknown) => unknown) => r(done()) });
      return chain;
    },
  } as never;
}

const tables: Tables = {
  wall_reports: [
    { id: "r1", post_id: "p1", reply_id: null, doubt_id: null, doubt_reply_id: null, reported_user_id: null, about: null, reason: "rude", created_at: "2026-12-13T01:00:00Z" },
    { id: "r2", post_id: null, reply_id: null, doubt_id: "d1", doubt_reply_id: "dr1", reported_user_id: "u2", about: "person", reason: "person reported from Doubts", created_at: "2026-12-13T02:00:00Z" },
    { id: "r3", post_id: null, reply_id: null, doubt_id: "d1", doubt_reply_id: null, reported_user_id: "u1", about: "content", reason: null, created_at: "2026-12-13T03:00:00Z" },
  ],
  wall_posts: [{ id: "p1", content: "wall words", author_id: "u3", is_anonymous: true }],
  wall_replies: [],
  doubts: [{ id: "d1", title: "Why is it so", body: "Please explain", user_id: "u1" }],
  doubt_replies: [{ id: "dr1", body: "an unkind answer", user_id: "u2" }],
  profiles: [
    { id: "u1", name: "Asha", email: "a@x.in" },
    { id: "u2", name: "Bela", email: "b@x.in" },
    { id: "u3", name: "Chitra", email: "c@x.in" },
  ],
};

describe("admin reports queue", () => {
  it("shows wall and Doubts reports together, anonymous wall authors staying hidden", async () => {
    const out = await wallReports(fake(tables, true));
    expect(out.map((r) => [r.id, r.source, r.about, r.kind, r.author])).toEqual([
      ["r1", "wall", "content", "post", null],
      ["r2", "doubts", "person", "reply", "Bela"],
      ["r3", "doubts", "content", "post", "Asha"],
    ]);
    expect(out[1]).toMatchObject({ text: "an unkind answer", authorId: "u2", where: "Why is it so" });
    expect(out[2]).toMatchObject({ text: "Why is it so\nPlease explain", reason: "No reason given" });
  });

  it("still shows wall reports before the doubts SQL has been run", async () => {
    const out = await wallReports(fake({ ...tables, wall_reports: [tables.wall_reports![0]!] }, false));
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: "r1", text: "wall words", source: "wall" });
  });

  it("labels each report in plain words", () => {
    expect(reportLabel({ source: "doubts", about: "person", kind: "reply", author: "Bela", where: null })).toBe("The person who wrote this answer in Doubts by Bela");
    expect(reportLabel({ source: "doubts", about: "content", kind: "post", author: null, where: null })).toBe("A doubt");
    expect(reportLabel({ source: "wall", about: "content", kind: "reply", author: null, where: null })).toBe("A reply on the class wall");
  });
});
