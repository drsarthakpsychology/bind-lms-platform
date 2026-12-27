import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}) }));
vi.mock("@/lib/people/sight", () => ({ adminSight: async () => ({ noSendPeople: new Set(["gone"]) }) }));

import { makeTestDb } from "@/lib/app-api/test-db";
import type { createAdminClient } from "@/lib/supabase/server";
import { audienceOf } from "./audience";

const day = (user_id: string, over = {}) => ({ id: `${user_id}-${JSON.stringify(over)}`, user_id, cohort_id: "c", date: "2026-12-30", batch: "evening", state: "published", ...over });
const db = makeTestDb({
  profiles: [{ id: "s1", role: "student", is_test: false }, { id: "gone", role: "student", is_test: false }, { id: "t", role: "student", is_test: true }, { id: "adm", role: "admin", is_test: false }],
  cohorts: [{ id: "c", name: "Cohort 2" }],
  cohort_members: [{ cohort_id: "c", user_id: "s1" }, { cohort_id: "c", user_id: "gone" }, { cohort_id: "other", user_id: "s2" }],
  clinic_teams: [{ id: "tm", name: "Neem" }],
  clinic_team_members: [{ team_id: "tm", user_id: "s1" }, { team_id: "x", user_id: "s2" }],
  clinic_opd_assignments: [day("s1"), day("gone"), day("s2", { batch: "morning" }), day("s3", { state: "draft" }), day("s4", { date: "2026-12-31" }), day("s5", { cohort_id: "other" })],
}) as unknown as ReturnType<typeof createAdminClient>;

describe("who gets a message", () => {
  it("a team, an OPD day, a batch and everyone: only the right students, never someone who ended", async () => {
    expect(await audienceOf({ to: "team", toId: "tm" }, db)).toEqual({ ids: ["s1"], label: "Team Neem" });
    expect((await audienceOf({ to: "opd_day", toId: "c", date: "2026-12-30", batch: "evening" }, db)).ids).toEqual(["s1"]);
    expect((await audienceOf({ to: "opd_day", toId: "c", date: "2026-12-30" }, db)).ids.sort()).toEqual(["s1", "s2"]);
    expect(await audienceOf({ to: "cohort", toId: "c" }, db)).toEqual({ ids: ["s1"], label: "Cohort 2" });
    expect((await audienceOf({ to: "everyone" }, db)).ids).toEqual(["s1"]);
    await expect(audienceOf({ to: "team", toId: "nope" }, db)).rejects.toMatchObject({ code: "not_found" });
  });
});
