import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { STUDENT_ID, appReq, noParams, read } from "@/lib/app-api/test-kit";
import { G, resetGuard } from "@/lib/app-api/test-guard";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());

import { clearDeviceCache } from "@/lib/app-api/devices";
import { GET, POST } from "@/app/api/app/v1/journal/route";
import { listJournal, saveJournalEntry } from "./server";

const A = "0f6c1c8e-5b2a-4c9e-9d7e-2a1b3c4d5e6f";
const B = "1f6c1c8e-5b2a-4c9e-9d7e-2a1b3c4d5e6f";
const rows = () => G.db.tables.journal_entries ?? [];

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  G.db.unique.journal_entries = [["id"]];
  G.flags = { ...G.flags, journal: "unlocked" };
});
const post = (entries: unknown) => POST(appReq("/journal", { body: { entries } }), noParams);

describe("the journal on the server", () => {
  it("one id is one entry, however often it is sent, and the words sent last are kept", async () => {
    const e = { id: A, content: "First", moodTag: "calm", createdAt: "2026-12-20T10:00:00.000Z" };
    expect((await read(await post([e]))).data).toEqual({ saved: [A] });
    expect((await read(await post([{ ...e, content: "First, again" }, { ...e, id: B }]))).data).toEqual({ saved: [A, B] });
    const got = (await read(await GET(appReq("/journal"), noParams))).data.entries;
    expect(got).toHaveLength(2);
    expect(got).toContainEqual({ id: A, content: "First, again", moodTag: "calm", createdAt: "2026-12-20T10:00:00.000Z" });
  });

  it("never touches or shows another student's entry", async () => {
    await saveJournalEntry(G.db as never, "someone-else", { id: A, content: "Theirs" });
    expect((await read(await post([{ id: A, content: "Mine" }]))).data).toEqual({ saved: [] });
    expect(rows()).toMatchObject([{ user_id: "someone-else", content: "Theirs" }]);
    expect(await listJournal(G.db as never, STUDENT_ID)).toEqual([]);
  });

  it("an entry written offline keeps its own time, but never a time still to come", async () => {
    const now = Date.parse("2026-12-23T10:00:00Z");
    await saveJournalEntry(G.db as never, "u", { id: A, content: "x", createdAt: "2030-01-01T00:00:00Z" }, now);
    expect(rows()[0]!.created_at).toBe("2026-12-23T10:00:00.000Z");
  });

  it("refuses an empty entry, one without an id, and an account where the journal is off", async () => {
    expect((await post([{ id: A, content: "  " }])).status).toBe(400);
    expect((await post([{ content: "x" }])).status).toBe(400);
    G.flags = { ...G.flags, journal: "off" };
    expect((await GET(appReq("/journal"), noParams)).status).toBe(403);
  });
});

describe("private to the student", () => {
  it("an entry can no longer be shared; an old share can still be ended", async () => {
    const share = await import("@/app/api/practice/journal/share/route");
    expect(Object.keys(share).sort()).toEqual(["DELETE", "runtime"]);
  });

  const files: string[] = [];
  const walk = (d: string) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (/\.tsx?$/.test(e.name) && !/\.test\./.test(e.name)) files.push(p);
    }
  };
  walk("src");

  it("only the student's own journal code, their data copy and the delete list name the table", () => {
    const named = files.filter((f) => readFileSync(f, "utf8").includes('"journal_entries"')).sort();
    expect(named).toEqual(["src/app/api/practice/journal/help/route.ts", "src/lib/course-end/data-tables.ts", "src/lib/journal/server.ts", "src/lib/people/end.ts", "src/lib/people/removal.ts"]);
    // Ending a student only counts rows (before a delete): it names the table once, in the counted list, and that count asks for no content.
    const end = readFileSync("src/lib/people/end.ts", "utf8");
    expect(end.split("journal_entries")).toHaveLength(2);
    expect(end).toContain('tables: ["library_notes", "study_marks", "journal_entries"]');
    expect(end).toContain('db.from(table).select("*", { count: "exact", head: true })');
  });

  it("the journal code has no service key, no notices and no logging", () => {
    for (const f of ["src/lib/journal/server.ts", "src/app/api/app/v1/journal/route.ts", "src/app/api/practice/journal/route.ts"]) expect(readFileSync(f, "utf8"), f).not.toMatch(/createAdminClient|console\.|notif(y|ications)|sendPush|email/i);
  });
});
