import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }), usePathname: () => "/admin/students", useSearchParams: () => new URLSearchParams() }));
vi.mock("../students/actions", () => ({ setAccountStatus: vi.fn(async () => ({})) }));
vi.mock("../cohorts/actions", () => ({ sendLoginLink: vi.fn(async () => ({})) }));
vi.mock("../students/bulk-import", () => ({ resetCredentialAction: vi.fn(async () => ({})) }));

import { csv as csvV2 } from "./students-table";
import { csv as csvOld, type StudentRowLite } from "../students/student-table";

const row = (over: Partial<StudentRowLite> = {}): StudentRowLite => ({
  id: "u1",
  name: "Asha Rao",
  email: "asha@example.com",
  roll: "VIBHA-000042",
  mobile: "+91 98765 43210",
  account: "active",
  presence: "today",
  lastSeen: null,
  cohorts: [{ id: "c1", name: "Batch 1" }],
  min7: 42,
  lecturesDone: 3,
  lecturesAvailable: 10,
  scope: "full",
  expiresAt: null,
  flags: [],
  ...over,
});

describe.each([
  ["v2 list", csvV2],
  ["old list", csvOld],
])("student list download (%s)", (_, csv) => {
  it("a name written as a formula comes out as plain text (SEC-4)", () => {
    const out = csv([row({ name: '=HYPERLINK("http://x","y")', email: "@SUM(1)" })]);
    const line = out.split("\n")[1];
    expect(line.startsWith(`"'=HYPERLINK(""http://x"",""y"")"`)).toBe(true);
    expect(line).toContain(`"'@SUM(1)"`);
  });

  it("keeps +91 mobile numbers and plain numbers as they are", () => {
    const line = csv([row()]).split("\n")[1];
    expect(line).toContain(`"+91 98765 43210"`);
    expect(line).toContain(`"42","3","10"`);
    expect(line.startsWith(`"Asha Rao","VIBHA-000042","asha@example.com"`)).toBe(true);
  });
});
