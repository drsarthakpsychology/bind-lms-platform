import { beforeEach, describe, expect, it, vi } from "vitest";

const h = vi.hoisted(() => ({ off: "" as string, allowed: true, gates: [] as unknown[], keys: [] as string[] }));
vi.mock("@/lib/auth/api-guard", () => ({
  requireStudentApi: vi.fn(async (g: { flag?: string }) => {
    h.gates.push(g);
    return g.flag === h.off ? { ok: false } : { ok: true, profile: { id: "u1" } };
  }),
}));
vi.mock("@/lib/rate-limit", () => ({
  rateLimitWrite: vi.fn(async (key: string) => {
    h.keys.push(key);
    return h.allowed;
  }),
}));

import { CLINICS } from "@/lib/practice/clinic";
import { loadClinicExpert } from "./actions";

beforeEach(() => {
  h.off = "";
  h.allowed = true;
  h.gates = [];
  h.keys = [];
});

describe("loadClinicExpert", () => {
  const c = CLINICS[0]!;

  it("sends one case's topic and expert side, never the one-liner or the clues", async () => {
    const r = await loadClinicExpert(c.id);
    expect(r).toEqual({ id: c.id, topic: c.topic, objective: c.objective, expertDifferential: c.expertDifferential, expertNext: c.expertNext, lesson: c.lesson });
    expect(r).not.toHaveProperty("clues");
    expect(r).not.toHaveProperty("diagnosis");
    expect(await loadClinicExpert("nope")).toBeNull();
  });

  it("needs both of the page's gates (learn and the clinic switch) and keeps a per-student rate limit", async () => {
    await loadClinicExpert(c.id);
    expect(h.gates).toEqual([{ path: "/practice/detective", flag: "learn" }, { path: "/practice/two-minute-clinic", flag: "two_minute_clinic" }]);
    expect(h.keys).toEqual(["clinicexpert:u1"]);
    h.off = "learn";
    expect(await loadClinicExpert(c.id)).toBeNull();
    h.off = "two_minute_clinic";
    expect(await loadClinicExpert(c.id)).toBeNull();
    h.off = "";
    h.allowed = false;
    expect(await loadClinicExpert(c.id)).toBeNull();
  });
});
