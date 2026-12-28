import { beforeEach, describe, expect, it, vi } from "vitest";

/** The admin issues a monthly merit draft: signed with the default signature, and with nothing else. */
const h = vi.hoisted(() => ({ db: null as unknown, me: { id: "admin-1", email: "owner@example.com" } as unknown, pdf: vi.fn<(d: Record<string, unknown>) => Promise<Buffer>>(async () => Buffer.from("%PDF-")), file: vi.fn<(bucket: string, key: string) => Promise<Buffer | null>>(async () => Buffer.from("png")), notify: vi.fn(async () => {}) }));
vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => h.db }));
vi.mock("@/lib/auth/guards", () => ({ requireSuperAdmin: async () => h.me, requireAdmin: async () => h.me }));
vi.mock("@/lib/auth/audit", () => ({ audit: vi.fn(async () => {}) }));
vi.mock("@/lib/people/sight", () => ({ adminSight: vi.fn() }));
vi.mock("@/lib/clinic/certificate-attendance", () => ({ certStandings: vi.fn() }));
vi.mock("@/lib/clinic/db", () => ({ clinicDb: vi.fn() }));
vi.mock("@/lib/achievements/server", () => ({ awardEligibleBadges: vi.fn() }));
vi.mock("@/lib/achievements/pdf", () => ({ generateCredentialPdf: h.pdf }));
vi.mock("@/lib/achievements/storage", () => ({ putCredentialAsset: vi.fn(async (k: string) => k), credentialDownloadUrl: vi.fn(), newCredentialId: () => "new-id" }));
vi.mock("@/lib/achievements/notify", () => ({ notifyCredential: h.notify }));
vi.mock("@/lib/media/r2", () => ({ getObjectBufferR2: h.file }));
vi.mock("@/lib/auth/roster", () => ({ sendResendEmail: vi.fn(), logEmailSend: vi.fn(), PREVIEW_GATE: "" }));
vi.mock("@/lib/app-api/push", () => ({ queuePush: () => undefined }));

import { issueMeritCertificate, meritAchievement } from "@/lib/achievements/merit";
import { fakeDb, type FakeDb } from "@/lib/certificates/fake-db";
import { issueCertificate } from "./actions";

let db: FakeDb;
const signers = (list: unknown) => (db.tables.admin_settings = [{ key: "certificate_signatories", value: list }]);
const row = () => db.tables.credentials[0];

beforeEach(async () => {
  for (const f of [h.pdf, h.file, h.notify]) f.mockClear();
  db = fakeDb({ achievements: [{ id: "sig", slug: "signature-doctor", signature_asset_path: "signatures/sig.png" }], credentials: [], profiles: [{ id: "u1", name: "Aanya Rao", email: "a@example.com", roll_number: null }], admin_settings: [] });
  h.db = db;
  const type = await meritAchievement(db as never, "2026-12-01", "Dec 2026");
  await issueMeritCertificate(db as never, type.id!, { userId: "u1", name: "Aanya Rao", email: null, rollNumber: null, month: "2026-12-01", monthLabel: "Dec 2026", detail: "Place 1" });
});
const issue = () => issueCertificate(String(row().credential_id));

describe("the monthly merit certificate", () => {
  it("is only a draft until the admin issues it", () => {
    expect(row().status).toBe("draft");
    expect(h.notify).not.toHaveBeenCalled();
  });
  it("is issued with the first default signatory who has a signature image, by name", async () => {
    signers([{ name: "Kavya Bothra", role: "COO", signatureFrom: null }, { name: "Dr. Sarthak Dave", role: "MBBS, MD (Psychiatry)", signatureFrom: "sig" }]);
    expect(await issue()).toEqual({ error: null });
    expect(h.file).toHaveBeenCalledWith(expect.anything(), "signatures/sig.png");
    expect(h.pdf.mock.calls[0][0]).toMatchObject({ signatory: { name: "Dr. Sarthak Dave", role: "MBBS, MD (Psychiatry)" }, signaturePng: expect.any(Buffer) });
    expect(row()).toMatchObject({ status: "issued", signature_asset_path: "signatures/sig.png" });
  });
  it("says where to pick one when there is none, and issues nothing", async () => {
    signers([{ name: "Kavya Bothra", role: "COO", signatureFrom: null }]);
    expect((await issue()).error).toContain("Certificates, Settings");
    expect(row().status).toBe("draft");
  });
  it("is not issued unsigned when the image cannot be read", async () => {
    signers([{ name: "Dr. Sarthak Dave", role: "MD", signatureFrom: "sig" }]);
    h.file.mockRejectedValueOnce(new Error("storage"));
    expect((await issue()).error).toContain("could not be read");
    expect(row().status).toBe("draft");
  });
  it("a course certificate still needs its own signature", async () => {
    signers([{ name: "Dr. Sarthak Dave", role: "MD", signatureFrom: "sig" }]);
    db.tables.achievements.find((a) => String(a.slug).startsWith("merit-"))!.slug = "course-1";
    expect((await issue()).error).toContain("Set an authorised signature");
    expect(row().status).toBe("draft");
  });
});
