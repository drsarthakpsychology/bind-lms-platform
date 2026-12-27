import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "./test-guard";
import { STUDENT_ID, STUDENT_TOKEN, appReq } from "./test-kit";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", async () => (await import("./test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("./test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("./test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("./test-guard")).blocksMock());

import { clearFirstDayCache, openBeforeStart } from "./first-day";
import { requireAppUser } from "./guard";
import { closedUntilStart } from "./me";
import { ApiFail } from "./respond";

const ask = (path: string) => requireAppUser(appReq(path, { token: STUDENT_TOKEN })).then(() => "ok", (e) => (e instanceof ApiFail ? `${e.code}: ${e.message}` : String(e)));
const joins = (days: number) => (G.db.tables.cohort_members = [{ user_id: STUDENT_ID, cohort_id: "c1", added_at: new Date(Date.now() + days * 86_400_000).toISOString() }]);

beforeEach(() => {
  resetGuard();
  clearFirstDayCache();
});

describe("a student added ahead, in the app", () => {
  it("lectures, practice, OPD and its form are closed until the first day; their own details stay open", async () => {
    joins(3);
    for (const p of ["/courses", "/practise/home", "/clinic/opd", "/clinic/opd/prefs-check", "/me/record"]) expect(await ask(p)).toMatch(/^access_block: This opens on .*, your first day\.$/);
    for (const p of ["/me", "/me/details", "/home", "/settings", "/notifications"]) expect(await ask(p)).toBe("ok");
  });
  it("someone who has started, or is in no batch, is not stopped", async () => {
    joins(-1);
    expect(await ask("/courses")).toBe("ok");
    clearFirstDayCache();
    G.db.tables.cohort_members = [];
    expect(await ask("/courses")).toBe("ok");
  });
  it("older builds get every section switched off", () => {
    const a = closedUntilStart({ blocks: [], can: { lectures: true, study: true, notifications: true } } as never);
    expect(a.can).toEqual({ lectures: false, study: false, notifications: true });
    expect(a.blocks).toContain("journey");
    expect(openBeforeStart("/mexico")).toBe(false);
  });
});
