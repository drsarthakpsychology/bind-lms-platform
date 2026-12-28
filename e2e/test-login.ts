/** The account the end-to-end tests sign in with. It comes from the environment only. */
export function testLogin(): { email: string; password: string } {
  const email = process.env.E2E_EMAIL || process.env.E2E_STUDENT_EMAIL;
  const password = process.env.E2E_PASSWORD || process.env.E2E_STUDENT_PASSWORD;
  if (!email || !password) throw new Error("Set E2E_EMAIL and E2E_PASSWORD (or E2E_STUDENT_EMAIL and E2E_STUDENT_PASSWORD) before running the end-to-end tests.");
  return { email, password };
}
