import { expect, it, vi } from "vitest";

const s = vi.hoisted(() => ({ value: {} as Record<string, unknown>, auth: "" }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/app-api/route", () => ({ appRoute: (o: { auth: string }, fn: (c: unknown) => unknown) => Object.assign(fn, { auth: o.auth }) }));
vi.mock("@/lib/ops/app-settings", () => ({ SETTING: { hours: "reply_hours" }, readSetting: async () => s.value, saveSetting: async () => null }));
vi.mock("@/lib/ops/reply-line", () => ({ REPLY_HOURS: { from: "11:00", to: "17:00" } }));
vi.mock("@/lib/site-facts/server", () => ({ saveHours: async () => undefined }));

import { GET } from "./route";

it("GET answers the hours he set, else the usual ones, to any admin", async () => {
  const get = GET as unknown as { (c: unknown): Promise<unknown>; auth: string };
  expect(get.auth).toBe("admin");
  expect(await get({})).toEqual({ from: "11:00", to: "17:00" });
  s.value = { from: "10:00", to: "15:30" };
  expect(await get({})).toEqual({ from: "10:00", to: "15:30" });
});
