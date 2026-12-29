import { beforeEach, describe, expect, it, vi } from "vitest";
import { makeTestDb } from "@/lib/app-api/test-db";

vi.mock("server-only", () => ({}));

const hidden = vi.hoisted(() => ({ load: vi.fn(async () => new Set<string>(["robot"])) }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: () => hidden.load() }));

import { loadSignOffRequests } from "./signoffs";

const entry = (id: string, userId: string) => ({
  id,
  user_id: userId,
  activity: "Interview",
  hours: 2,
  date: "2026-11-15",
  supervisor_name: "Dr S",
  competency_id: null,
  signoff_status: "requested",
});
const profile = (id: string, email: string, name: string | null) => ({ id, email, name });

beforeEach(() => {
  hidden.load.mockResolvedValue(new Set<string>(["robot"]));
});

describe("loadSignOffRequests", () => {
  it("returns requested entries, test accounts left out", async () => {
    const db = makeTestDb();
    db.tables.supervision_entries = [entry("e1", "asha"), entry("e2", "robot")];
    db.tables.profiles = [profile("asha", "asha@x.org", "Asha"), profile("robot", "robot@x.org", "Robot")];
    const rows = await loadSignOffRequests(db as never);
    expect(rows.map((r) => r.id)).toEqual(["e1"]);
    expect(rows[0].studentEmail).toBe("asha@x.org");
  });

  it("still answers the entries when the hidden-ids read fails", async () => {
    hidden.load.mockRejectedValue(new Error("profiles read failed"));
    const db = makeTestDb();
    db.tables.supervision_entries = [entry("e1", "asha"), entry("e2", "robot")];
    db.tables.profiles = [profile("asha", "asha@x.org", "Asha")];
    const rows = await loadSignOffRequests(db as never);
    // A failed hidden read stops filtering, but never drops the whole list.
    expect(rows.map((r) => r.id)).toEqual(["e1", "e2"]);
  });
});
