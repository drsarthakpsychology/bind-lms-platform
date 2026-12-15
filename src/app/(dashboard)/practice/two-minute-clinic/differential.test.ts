import { describe, expect, it, vi } from "vitest";

vi.mock("./actions", () => ({ loadClinicExpert: vi.fn(async () => null) }));
import { differentialMatch } from "./clinic";

describe("two-minute clinic reaction check", () => {
  const expert = ["Major depressive disorder (somatic presentation)", "Adjustment disorder", "Chronic medical illness"];
  it("names the top diagnosis", () => expect(differentialMatch("depression, anaemia", expert)).toBe("top"));
  it("names another listed one", () => expect(differentialMatch("adjustment problems", expert)).toBe("listed"));
  it("stays quiet on blank or unmatched text", () => {
    expect(differentialMatch("", expert)).toBe("none");
    expect(differentialMatch("disorder", expert)).toBe("none");
    expect(differentialMatch("hypothyroid", expert)).toBe("none");
  });
});

describe("two-minute clinic answer protection", () => {
  it("the browser part never imports the case bank (only the one-liners come from the page)", async () => {
    const { readFileSync } = await import("node:fs");
    const { join } = await import("node:path");
    const src = readFileSync(join(__dirname, "clinic.tsx"), "utf8");
    expect(src).not.toMatch(/from "@\/lib\/practice\/clinic"/);
    expect(src).not.toMatch(/clinic-bank/);
    expect(src).toMatch(/import type \{[^}]*\} from "@\/lib\/practice\/clinic-split"/);
  });
});
