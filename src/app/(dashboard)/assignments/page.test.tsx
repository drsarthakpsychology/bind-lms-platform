import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const h = vi.hoisted(() => ({ rows: [] as unknown[], role: "student" }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {} }), usePathname: () => "/assignments", redirect: (to: string) => { throw new Error(`redirect ${to}`); } }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => ({ status: "ok", profile: { id: "s1", role: h.role, scope: "full" } }) }));
vi.mock("@/lib/auth/session-redirect", () => ({ leaveWithoutSession: () => null }));
vi.mock("@/lib/course/mine", () => ({ loadMyCourses: async () => [{ id: "c1", title: "Course", is_published: true }] }));
vi.mock("@/components/course/course-overview", () => ({ loadCourseOverview: async () => ({ courseId: "c1", weeks: [] }) }));
vi.mock("@/lib/app-api/assignments", () => ({ assignmentRows: async () => h.rows }));

import MyTasksPage from "./page";

const row = (id: string, state: string, over: Record<string, unknown> = {}) => ({ id, lessonId: `L${id}`, courseId: "c1", title: "Your task", lessonTitle: `Lecture ${id}`, week: 1, dueAt: null, status: "not_started", score: null, state, isLate: false, ...over });

describe("Assignments page", () => {
  it("groups Do it again first, then To do soonest due first, Sent, Accepted; each row opens the lecture's task", async () => {
    h.rows = [row("1", "accepted"), row("2", "not_done", { dueAt: "2026-12-20T00:00:00Z" }), row("3", "sent", { isLate: true }), row("4", "redo"), row("5", "not_done", { dueAt: "2026-12-16T12:30:00Z" })];
    const html = renderToStaticMarkup(await MyTasksPage());
    const order = ["Do it again", "To do", "Sent", "Accepted"].map((t) => html.indexOf(`>${t}<`));
    expect(order.every((i) => i >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
    expect(html.indexOf("Lecture 5")).toBeLessThan(html.indexOf("Lecture 2"));
    expect(html).toContain("Due 16 Dec, 6:00 pm");
    expect(html).toContain("Sent late");
    expect(html).toContain('href="/courses/c1/lessons/L4?tab=assignment"');
    expect(html).not.toMatch(/[–—]/);
  });
  it("says so plainly when there is nothing", async () => {
    h.rows = [];
    expect(renderToStaticMarkup(await MyTasksPage())).toContain("No assignments yet");
  });
  it("sends an admin (not previewing as a student) to the review screen", async () => {
    h.role = "admin";
    await expect(MyTasksPage()).rejects.toThrow("redirect /admin/submissions");
    h.role = "student";
  });
});
