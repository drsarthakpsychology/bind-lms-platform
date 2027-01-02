import { beforeEach, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactNode } from "react";

const h = vi.hoisted(() => ({ status: "unauthenticated" }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: h.status }) }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/components/auth/auth-shell", () => ({ AuthShell: (p: { children: ReactNode; after?: ReactNode }) => [p.children, p.after] }));
vi.mock("./login-form", () => ({ LoginForm: () => "the form" }));

import LoginPage from "./page";

const NOTE = "We could not check your login just now.";
const page = async (q: Record<string, string> = {}) => renderToStaticMarkup(await LoginPage({ searchParams: Promise.resolve(q) }));

beforeEach(() => {
  h.status = "unauthenticated";
});

it("says so when the sign-in could not be checked, with a way back to the same page", async () => {
  const html = await page({ why: "busy", next: "/courses/x" });
  expect(html).toContain(NOTE);
  expect(html).toContain('href="/login?why=busy&amp;next=%2Fcourses%2Fx"');
  expect(html).toContain("the form");
  h.status = "unavailable";
  expect(await page()).toContain(NOTE);
});

it("goes straight in once the sign-in checks out again", async () => {
  h.status = "ok";
  await expect(page({ why: "busy", next: "/courses/x" })).rejects.toThrow("redirect:/courses/x");
});

it("says nothing of it to someone who is simply signed out, and never links to another site", async () => {
  expect(await page()).not.toContain(NOTE);
  expect(await page({ why: "busy", next: "https://evil.test/" })).not.toContain("evil.test");
});

it("offers a new link and, to somebody who is no student, a call", async () => {
  const html = await page();
  expect(html).toMatch(/href="\/forgot-password">Forgot password\?/);
  expect(html).toMatch(/href="\/waitlist">Not a student\? Ask for a call/);
});
