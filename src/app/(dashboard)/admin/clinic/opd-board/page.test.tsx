// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({
  me: { id: "a1", role: "admin" } as { id: string; role: string } | null,
  board: { ok: false, code: "unavailable", error: "x" } as unknown,
  papers: { ok: false, code: "unavailable", error: "Case papers are not switched on yet." } as unknown,
  cookie: undefined as string | undefined,
  asked: [] as unknown[],
}));

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: (to: string) => { throw new Error(`redirect ${to}`); }, useRouter: () => ({ refresh: () => undefined, push: () => undefined }), usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => (h.cookie ? { value: h.cookie } : undefined) }) }));
vi.mock("@/lib/auth/guards", () => ({ requireAdmin: async () => h.me, isSuperAdmin: (p: { role: string } | null) => p?.role === "admin" }));
vi.mock("@/lib/clinic/engine/actions", () => ({
  opdBoard: async (cohort: unknown) => {
    h.asked.push(cohort);
    return h.board;
  },
  opdApplyRun: vi.fn(),
  opdAddAwayRange: vi.fn(),
  opdPatchAwayRange: vi.fn(),
  opdRemoveAwayRange: vi.fn(),
  opdDayAction: vi.fn(),
  opdDiscardRun: vi.fn(),
  opdHistory: vi.fn(),
  opdPatchStudent: vi.fn(),
  opdPlanNow: vi.fn(),
  opdSaveRules: vi.fn(),
  opdSaveStartRules: vi.fn(),
  opdWhy: vi.fn(),
  opdCohorts: async () => ({ ok: false, code: "forbidden", error: "x" }),
  opdPrefsCount: async () => ({ ok: false, code: "forbidden", error: "x" }),
  opdSetList: vi.fn(),
  opdClearAllPrefs: vi.fn(),
}));
vi.mock("./actions", () => ({
  opdAddOfflineCases: vi.fn(),
  opdEmails: vi.fn(),
  opdSaveEmails: vi.fn(),
  opdStudentDetail: vi.fn(),
  opdPapers: async () => h.papers,
  opdVisitCases: async () => h.papers,
  opdDecideVisit: vi.fn(),
  opdReviewPaper: vi.fn(),
  opdPaperLink: vi.fn(),
  opdRelinkPaper: vi.fn(),
  opdCasesOf: vi.fn(),
  opdOldPapers: vi.fn(),
  opdRemoveOldPapers: vi.fn(),
}));
vi.mock("@/lib/clinic/data", () => ({ cohortList: async () => [] }));
vi.mock("@/lib/clinic/db", () => ({ clinicDb: () => ({}) }));
vi.mock("@/lib/app-url", () => ({ appUrl: () => "https://example.com" }));

import OpdBoardPage from "./page";
import OpdPapersPage from "./papers/page";

beforeEach(() => {
  h.me = { id: "a1", role: "admin" };
  h.cookie = undefined;
  h.asked = [];
});

describe("OPD planner page", () => {
  it("before the OPD planning update: one calm line, nothing else", async () => {
    h.board = { ok: false, code: "unavailable", error: "Automatic OPD planning is not switched on yet. It starts once the OPD planning database update is run." };
    render(await OpdBoardPage({ searchParams: Promise.resolve({ view: "students" }) }));
    expect(screen.getByText("OPD planning is not set up yet.")).toBeTruthy();
    expect(screen.queryByText("Students")).toBeNull();
  });

  it("a cohort with no OPD settings yet is not called a database problem", async () => {
    h.board = { ok: false, code: "unavailable", error: "OPD is not set up for this batch yet. Put students on the OPD list in step 1 to start." };
    render(await OpdBoardPage({ searchParams: Promise.resolve({ view: "students" }) }));
    expect(screen.getByText("OPD is not set up for this batch yet. Put students on the OPD list in step 1 to start.")).toBeTruthy();
    expect(screen.queryByText(/database update/)).toBeNull();
  });

  it("opens on the cohort remembered from last time when the address names none", async () => {
    h.cookie = "c0c0c0c0-0000-4000-8000-000000000002";
    h.board = { ok: false, code: "unavailable", error: "x" };
    await OpdBoardPage({ searchParams: Promise.resolve({ view: "students" }) });
    expect(h.asked).toEqual(["c0c0c0c0-0000-4000-8000-000000000002"]);
    await OpdBoardPage({ searchParams: Promise.resolve({ view: "students", cohort: "c0c0c0c0-0000-4000-8000-000000000003" }) });
    expect(h.asked[1]).toBe("c0c0c0c0-0000-4000-8000-000000000003");
  });

  it("OPD opens on its days: no view, and the old Free seats page, go there", async () => {
    await expect(OpdBoardPage({ searchParams: Promise.resolve({}) })).rejects.toThrow("redirect /admin/clinic/opd-day");
    await expect(OpdBoardPage({ searchParams: Promise.resolve({ view: "free" }) })).rejects.toThrow("redirect /admin/clinic/opd-day");
  });

  it("the old Seats by week page leads to the one week, the same week", async () => {
    await expect(OpdBoardPage({ searchParams: Promise.resolve({ view: "week", cohort: "c0c0c0c0-0000-4000-8000-000000000003", week: "2026-12-28" }) })).rejects.toThrow("redirect /admin/clinic/opd-day?cohort=c0c0c0c0-0000-4000-8000-000000000003&week=2026-12-28");
  });

  it("students who are not admins are sent away", async () => {
    h.me = null;
    await expect(OpdBoardPage({ searchParams: Promise.resolve({ view: "students" }) })).rejects.toThrow("redirect /dashboard");
  });
});

describe("OPD case papers page", () => {
  it("before the update: not set up; without the review permission: says who can", async () => {
    h.papers = { ok: false, code: "unavailable", error: "Case papers are not switched on yet." };
    const a = render(await OpdPapersPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText("OPD planning is not set up yet.")).toBeTruthy();
    a.unmount();
    h.papers = { ok: false, code: "forbidden", error: "x" };
    render(await OpdPapersPage({ searchParams: Promise.resolve({}) }));
    expect(screen.getByText(/staff given the permission to review papers/)).toBeTruthy();
  });
});
