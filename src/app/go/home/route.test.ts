import { describe, expect, it, vi } from "vitest";

const session = vi.hoisted(() => ({ value: { status: "none" } as { status: string; profile?: { role: string } } }));
const live = vi.hoisted(() => ({ on: false }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/front/live", () => ({ get FRONT_LIVE() { return live.on; } }));
vi.mock("@/lib/auth/session", () => ({ getSession: async () => session.value }));

import { GET } from "./route";

async function go(s: typeof session.value) {
  session.value = s;
  const res = await GET(new Request("https://vibha.test/go/home") as never);
  const to = new URL(res.headers.get("location") ?? "");
  return to.pathname + to.hash;
}

describe("/go/home", () => {
  it("sends each person to their own home", async () => {
    expect(await go({ status: "none" })).toBe("/");
    expect(await go({ status: "ok", profile: { role: "student" } })).toBe("/dashboard");
    expect(await go({ status: "ok", profile: { role: "admin" } })).toBe("/admin");
    expect(await go({ status: "ok", profile: { role: "view_admin" } })).toBe("/admin");
  });
  it("on the new homepage an ended sign-in is told apart from a running one", async () => {
    live.on = true;
    for (const status of ["none", "unauthenticated", "expired", "session_replaced", "blocked", "unavailable"]) expect(await go({ status }), status).toBe("/#visitor");
    expect(await go({ status: "ok", profile: { role: "student" } })).toBe("/dashboard");
    live.on = false;
  });
});
