import { afterEach, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
const s = vi.hoisted(() => ({ value: {} as Record<string, unknown>, fail: false }));
vi.mock("./app-settings", () => ({ SETTING: { closed: "app_closed" }, readSetting: async () => { if (s.fail) throw new Error("down"); return s.value; } }));

import { assertOpen, closedNow } from "./closed";

afterEach(() => { s.fail = false; delete process.env.APP_CLOSED_IGNORE; });

it("closed stops students only: work waits, the next OPD opens, admins always pass, and a failed read is open", async () => {
  s.value = { closed: true, message: "Back at 4.", backAt: null };
  for (const role of ["admin", "view_admin"]) for (const m of ["GET", "POST"]) await expect(assertOpen(role, m, "/courses")).resolves.toBeUndefined();
  await expect(assertOpen("student", "GET", "/courses")).rejects.toMatchObject({ code: "forbidden", message: "Back at 4.", details: { reason: "closed" } });
  // 500: every app build keeps a write that got this and sends it again.
  await expect(assertOpen("student", "POST", "/save")).rejects.toMatchObject({ code: "server_error" });
  for (const p of ["/clinic/opd", "/clinic/opd/day", "/me", "/notifications/x"]) await expect(assertOpen("student", "GET", p)).resolves.toBeUndefined();
  await expect(assertOpen("student", "POST", "/clinic/opd/day")).rejects.toMatchObject({ code: "server_error" });
  process.env.APP_CLOSED_IGNORE = "1";
  expect(await closedNow()).toBeNull();
  delete process.env.APP_CLOSED_IGNORE;
  s.fail = true;
  expect(await closedNow()).toBeNull();
});
