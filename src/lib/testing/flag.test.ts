import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", () => ({ redirect: () => undefined }));
vi.mock("@/lib/supabase/server", () => ({ createAdminClient: () => ({}) }));

import { withDefaults } from "@/lib/flags";
import { TESTING_GATE } from "./gate";

describe("Testing Lab switch", () => {
  it("follows the OSCE switch while it has no row of its own", () => {
    expect(withDefaults({ osce: "unlocked" }).testing_lab).toBe("unlocked");
    expect(withDefaults({ osce: "live" }).testing_lab).toBe("live");
    expect(withDefaults({}).testing_lab).toBeUndefined();
  });

  it("keeps its own state once the owner sets it", () => {
    expect(withDefaults({ osce: "unlocked", testing_lab: "off" }).testing_lab).toBe("off");
    expect(withDefaults({ osce: "off", testing_lab: "unlocked" }).testing_lab).toBe("unlocked");
  });

  it("is the gate the pages, the actions and the app routes use", () => {
    expect(TESTING_GATE).toEqual({ path: "/practice/testing", flag: "testing_lab" });
  });
});
