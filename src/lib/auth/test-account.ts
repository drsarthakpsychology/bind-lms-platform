import { randomBytes } from "node:crypto";

/** The admin "Reset test password" is only for a marked test student account. A real person gets a new setup link instead. */
export function canResetTestPassword(p: { is_test?: boolean | null; role?: string | null } | null | undefined): boolean {
  return Boolean(p && p.is_test === true && p.role === "student");
}

/** A new random password for a test account (24 characters, 144 random bits). Shown once to the admin, never kept. */
export function newTestPassword(): string {
  return randomBytes(18).toString("base64url");
}
