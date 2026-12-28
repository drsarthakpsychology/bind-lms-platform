import { describe, expect, it } from "vitest";
import { checkNewPassword } from "./password-policy";
import { canResetTestPassword, newTestPassword } from "./test-account";

describe("reset of a test account", () => {
  it("allows only marked test student accounts", () => {
    expect(canResetTestPassword({ is_test: true, role: "student" })).toBe(true);
  });
  it("refuses real students, admins and unknown accounts", () => {
    expect(canResetTestPassword({ is_test: false, role: "student" })).toBe(false);
    expect(canResetTestPassword({ is_test: null, role: "student" })).toBe(false);
    expect(canResetTestPassword({ is_test: true, role: "admin" })).toBe(false);
    expect(canResetTestPassword(null)).toBe(false);
  });
  it("makes a different password each time, and one our own rules accept", () => {
    const made = Array.from({ length: 50 }, newTestPassword);
    expect(new Set(made).size).toBe(50);
    for (const p of made) {
      expect(p).toMatch(/^[A-Za-z0-9_-]{24}$/);
      expect(checkNewPassword(p)).toBeNull();
    }
  });
});
