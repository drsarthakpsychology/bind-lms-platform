import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/push", () => ({ queuePush: vi.fn() }));
vi.mock("@/lib/test-mode/server", () => ({ sandboxRecipients: async (ids: string[]) => ids }));
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
let db: FakeDb;
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => db }));
import { reportJobFailed, reportUptime } from "./alerts";

const NOW = new Date("2026-12-23T03:23:00Z");
const titles = () => db.tables.notifications.map((n) => `${n.user_id}: ${n.title}`);
beforeEach(() => {
  db = fakeDb({ profiles: [{ id: "a", role: "admin", status: "active", email: "a@x.co" }, { id: "s", role: "student", status: "active", email: "s@x.co" }], notifications: [] });
});

describe("GitHub checks tell the admin inside admin", () => {
  it("says nothing while all is well", async () => {
    await reportUptime({ failed: 0, email: true }, NOW);
    expect(titles()).toEqual([]);
  });
  it("says the site was down, once, and only to admins", async () => {
    await reportUptime({ failed: 3, email: true }, NOW);
    await reportUptime({ failed: 3, email: true }, NOW);
    expect(titles()).toEqual(["a: The website was down"]);
    expect(db.tables.notifications[0].body).toContain("3 hourly checks");
  });
  it("says the alert email is off once a month, not every hour", async () => {
    await reportUptime({ failed: 0, email: false }, NOW);
    await reportUptime({ failed: 0, email: false }, new Date("2026-12-24T03:23:00Z"));
    expect(titles()).toEqual(["a: Site-down emails are off"]);
  });
  it("a failed job reaches the bell when its email cannot", async () => {
    await reportJobFailed("The nightly backup FAILED", NOW);
    expect(db.tables.notifications[0].body).toContain("nightly backup");
  });
});
