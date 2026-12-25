import { expect, it, vi } from "vitest";

const people = [
  { id: "admin", role: "admin", is_test: true },
  { id: "tester", role: "student", is_test: true },
  { id: "asha", role: "student", is_test: false },
];
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("@/lib/people/hidden-ids", () => ({ loadHiddenIds: async () => new Set(people.filter((p) => p.is_test).map((p) => p.id)) }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "none" }) }));
vi.mock("@/lib/supabase/server", () => ({
  createAdminClient: () => ({ from: () => ({ select: () => ({ in: (_c: string, roles: string[]) => ({ in: async (_i: string, ids: string[]) => ({ data: people.filter((p) => roles.includes(p.role) && ids.includes(p.id)) }) }) }) }) }),
}));

import { sandboxRecipients } from "./server";

/** On the live site the admin's own account is marked as a test account: 2 doubts came in and no notice reached the admin (25 Dec 2026). */
it("notices reach the admin although that account is marked as a test account; a test student still gets none", async () => {
  expect(await sandboxRecipients(["admin", "tester", "asha"])).toEqual(["admin", "asha"]);
});
