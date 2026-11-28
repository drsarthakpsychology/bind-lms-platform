import { beforeEach, describe, expect, it, vi } from "vitest";

/** The sign-in ended mid-assignment: every hand-in says "signed out", never "Not authorized". */
vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: () => undefined }));
const h = vi.hoisted(() => ({ status: "session_replaced" }));
vi.mock("@/lib/auth/guards", () => ({ requireSession: async () => null }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: h.status }) }));
vi.mock("@/lib/supabase/server", () => ({ createClient: async () => ({}), createAdminClient: () => ({}) }));

import { getSubmissionAudioUrl, prepareSubmissionUpload, submitAudioAssignment, submitTextAssignment, submitWithFiles, unsubmitAssignment } from "./actions";

const KEEP = "You were signed out. Copy your answer, then sign in again.";

beforeEach(() => {
  h.status = "session_replaced";
});

describe("lesson hand-ins after the sign-in ended", () => {
  it("tell the student to copy their answer and sign in again", async () => {
    const form = new FormData();
    form.set("textContent", "my answer");
    expect((await submitTextAssignment("a1", { error: null }, form)).error).toBe(KEEP);
    expect(await prepareSubmissionUpload("a1", "x.pdf")).toEqual({ ok: false, error: KEEP });
    expect((await submitWithFiles("a1", "note", [])).error).toBe(KEEP);
    expect((await submitAudioAssignment("a1", "a1/u1/x.m4a")).error).toBe(KEEP);
    expect((await unsubmitAssignment("a1")).error).toBe("You were signed out. Sign in again.");
    expect(await getSubmissionAudioUrl("a1", "a1/u1/x.m4a")).toMatchObject({ ok: false, error: "You were signed out. Sign in again." });
  });
  it("paused or ended while writing: says so, and that the answer was not sent", async () => {
    for (const status of ["blocked", "expired"]) {
      h.status = status;
      const form = new FormData();
      form.set("textContent", "my answer");
      expect((await submitTextAssignment("a1", { error: null }, form)).error).toBe("Your access is paused or has ended. Copy your answer; it was not sent.");
      expect((await submitWithFiles("a1", "note", [])).error).toBe("Your access is paused or has ended. Copy your answer; it was not sent.");
      expect((await unsubmitAssignment("a1")).error).toBe("Your access is paused or has ended.");
    }
  });
});
