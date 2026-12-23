import { describe, expect, it } from "vitest";
import { blocksFor } from "./look";
import { uiV2For } from "./v2";

describe("look_blocks", () => {
  it("unset or live: admins only", () => {
    for (const f of [{}, { look_blocks: "live" }, { look_blocks: "live", ui_v2: "unlocked" }]) {
      expect(blocksFor(f, "admin")).toBe(true);
      expect(blocksFor(f, "view_admin")).toBe(true);
      expect(blocksFor(f, "student")).toBe(false);
      expect(blocksFor(f, null)).toBe(false);
    }
    expect(blocksFor(null, "student")).toBe(false);
  });
  it("unlocked: everyone, and it brings the design under it along", () => {
    for (const r of ["admin", "student", "alumni"]) {
      expect(blocksFor({ look_blocks: "unlocked", ui_v2: "off" }, r)).toBe(true);
      expect(uiV2For({ look_blocks: "unlocked", ui_v2: "off" }, r)).toBe(true);
    }
  });
  it("off: nobody, and ui_v2 answers as before", () => {
    expect(blocksFor({ look_blocks: "off" }, "admin")).toBe(false);
    expect(uiV2For({ look_blocks: "off", ui_v2: "unlocked" }, "student")).toBe(true);
    expect(blocksFor({ ui_v2: "off" }, "admin")).toBe(false);
  });
});
