import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";

it("no browser file pulls in server-only code (a real build refuses it)", () => {
  let out = "";
  try {
    out = execFileSync("node", ["scripts/client-server-check.mjs"], { encoding: "utf8" });
  } catch (e) {
    out = String((e as { stdout?: string }).stdout ?? e);
  }
  expect(out).toContain("No browser file pulls in server-only code");
});
