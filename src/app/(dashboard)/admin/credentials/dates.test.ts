import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
const h = vi.hoisted(() => ({ issuedAt: [] as string[] }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => ({ id: "me", email: "me@x.co", role: "admin" }) }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }) }),
}));
vi.mock("@/lib/achievements/pdf", () => ({
  generateCredentialPdf: async (o: { issuedAt: string }) => (h.issuedAt.push(o.issuedAt), Buffer.from("pdf")),
}));
vi.mock("@/lib/achievements/storage", () => ({ putCredentialAsset: async () => undefined, newCredentialId: () => "C-1" }));
vi.mock("@/lib/achievements/notify", () => ({ emailCustomCertificate: async () => undefined, notifyCredential: async () => undefined }));
vi.mock("@/lib/media/r2", () => ({ getObjectBufferR2: async () => null }));
vi.mock("@/lib/achievements/manual-award", () => ({ awardBadgeManually: async () => ({}) }));

import { ATTENDANCE_REFUSED } from "@/lib/certificates/issue-input";
import { issueCertificateToAnyone, issueCustomCertificate, previewCertificateToAnyone, previewCustomCertificate } from "./actions";

beforeEach(() => {
  h.issuedAt = [];
  vi.useFakeTimers();
  // 1:30 am on 15 Dec in India is still 14 Dec in UTC.
  vi.setSystemTime(new Date("2026-12-14T20:00:00Z"));
});
afterEach(() => vi.useRealTimers());

describe("certificate dates default to the India day", () => {
  it("preview without a date carries today's India date", async () => {
    await previewCustomCertificate({ userId: "u1", studentName: "Asha", title: "Course" } as Parameters<typeof previewCustomCertificate>[0]);
    await previewCertificateToAnyone({ name: "Asha", title: "Course", paragraph: "" } as unknown as Parameters<typeof previewCertificateToAnyone>[0]);
    expect(h.issuedAt).toEqual(["2026-12-15", "2026-12-15"]);
  });

  it("a date the admin picked is kept", async () => {
    await previewCustomCertificate({ userId: "u1", studentName: "Asha", title: "Course", issuedOn: "2026-11-01" } as Parameters<typeof previewCustomCertificate>[0]);
    expect(h.issuedAt).toEqual(["2026-11-01"]);
  });
});

describe("a typed attendance percentage is never printed", () => {
  it("is refused in every printed line, before anything is made", async () => {
    const line = "Attendance of 85% in OPD";
    const custom = { userId: "u1", studentName: "Asha", title: "Course", email: false };
    for (const f of ["title", "studentName", "heading", "lead", "description"]) expect(await issueCustomCertificate({ ...custom, [f]: line }), f).toEqual({ error: ATTENDANCE_REFUSED });
    const anyone = { name: "Asha", email: "asha@example.com", title: "Course", paragraph: "Helped at the camp.", email_it: false };
    for (const f of ["name", "title", "heading", "lead", "paragraph"]) expect(await issueCertificateToAnyone({ ...anyone, [f]: line }), f).toEqual({ error: ATTENDANCE_REFUSED });
    expect(h.issuedAt).toEqual([]);
  });
});
