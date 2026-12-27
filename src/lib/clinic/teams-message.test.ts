import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  notifyClinicResult: vi.fn(async () => ({ notified: 0, failed: 0 })),
  sendNotifications: vi.fn(async () => ({ error: null as string | null, created: 0, emailed: 0, emailFailed: 0, batchId: null })),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => void fn() }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));
vi.mock("@/lib/notify/clinic", () => ({
  notifyClinicResult: h.notifyClinicResult,
  notifyClinic: async () => 0,
}));
vi.mock("@/lib/notify/send", () => ({
  sendNotifications: h.sendNotifications,
}));
// The message action's only session / test-mode reads are the cohort and sandbox gates;
// keep those out of the test and exercise the real member resolution below.
vi.mock("./data", async (orig) => ({
  ...(await orig<typeof import("./data")>()),
  requireCohort: async (_db: unknown, cohortId: string | null | undefined) => cohortId ?? COHORT,
  assertSandbox: async () => undefined,
}));

import { resetGuard } from "@/lib/app-api/test-guard";
import { ADMIN_ID } from "@/lib/app-api/test-kit";
import { clinicDb } from "./db";
import { messageTeam } from "./teams";

const COHORT = "c0c0c0c0-0000-4000-8000-000000000001";
const TEAM = "aaaaaaaa-0000-4000-8000-000000000001";
const MEMBERS = ["11111111-1111-4111-8111-111111111111", "22222222-2222-4222-8222-222222222222", "33333333-3333-4333-8333-333333333333"];

const teamRow = { id: TEAM, cohort_id: COHORT, batch: "morning", name: "Team Cortex", position: 0, lead_id: null, created_at: "2026-11-01T00:00:00Z" };
const memberRows = (ids: string[]) => ids.map((u) => ({ cohort_id: COHORT, user_id: u, team_id: TEAM }));

function seed(ids: string[] = MEMBERS) {
  resetGuard({ clinic_teams: [teamRow], clinic_team_members: memberRows(ids) });
}

const OK = (created: number, emailFailed = 0) => ({ error: null as string | null, created, emailed: created, emailFailed, batchId: null });

beforeEach(() => {
  h.notifyClinicResult.mockReset();
  h.notifyClinicResult.mockResolvedValue({ notified: 0, failed: 0 });
  h.sendNotifications.mockReset();
  h.sendNotifications.mockResolvedValue(OK(0));
});

describe("messageTeam", () => {
  it("resolves every member and sends one notice, in the app, and an email only when asked", async () => {
    seed();
    h.sendNotifications.mockResolvedValueOnce(OK(3));
    const r = await messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Please bring your case log book." }, ADMIN_ID);
    expect(h.sendNotifications).toHaveBeenCalledWith(expect.objectContaining({
      userIds: MEMBERS,
      title: "Your OPD team: Team Cortex",
      type: "message",
      sentBy: ADMIN_ID,
      alsoEmail: false,
    }));
    expect(r).toEqual({ notified: 3, failed: 0, total: 3 });
    // An email too only when the admin switched it on.
    await messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Please bring your case log book.", alsoEmail: true }, ADMIN_ID);
    expect((h.sendNotifications.mock.lastCall as unknown[])[0]).toMatchObject({ alsoEmail: true });
  });

  it("uses the subject as the title when one is given", async () => {
    seed();
    h.sendNotifications.mockResolvedValueOnce(OK(3));
    await messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, subject: "  Room change  ", text: "Now in room 3." }, ADMIN_ID);
    expect(h.sendNotifications).toHaveBeenCalledWith(expect.objectContaining({ title: "Room change" }));
  });

  it("refuses an empty message", async () => {
    seed();
    await expect(messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "   " }, ADMIN_ID)).rejects.toMatchObject({ code: "bad_request", details: { fields: ["text"] } });
    expect(h.sendNotifications).not.toHaveBeenCalled();
  });

  it("refuses a team that does not exist", async () => {
    seed();
    await expect(messageTeam(clinicDb(), { cohortId: COHORT, teamId: "ffffffff-0000-4000-8000-000000000001", text: "Hello" }, ADMIN_ID)).rejects.toMatchObject({ code: "not_found" });
  });

  it("refuses a team with no members", async () => {
    seed([]);
    await expect(messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Hello" }, ADMIN_ID)).rejects.toMatchObject({ code: "conflict" });
    expect(h.sendNotifications).not.toHaveBeenCalled();
  });

  it("surfaces a partial failure so the admin can be told who was not reached", async () => {
    seed();
    h.sendNotifications.mockResolvedValueOnce(OK(1, 0));
    const r = await messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Hello" }, ADMIN_ID);
    expect(r).toEqual({ notified: 1, failed: 2, total: 3 });
  });

  it("counts students, not emails: a failed email copy is not a missed student", async () => {
    seed();
    h.sendNotifications.mockResolvedValueOnce(OK(3, 2));
    expect(await messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Hello" }, ADMIN_ID)).toEqual({ notified: 3, failed: 0, total: 3 });
  });

  it("says the reason when nobody got it", async () => {
    seed();
    h.sendNotifications.mockResolvedValueOnce({ ...OK(0), error: "The notice could not be saved." });
    await expect(messageTeam(clinicDb(), { cohortId: COHORT, teamId: TEAM, text: "Hello" }, ADMIN_ID)).rejects.toMatchObject({ message: "The notice could not be saved." });
  });
});
