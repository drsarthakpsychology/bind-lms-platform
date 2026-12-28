import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const file = (name: string) => readFileSync(join(__dirname, name), "utf8");
const names = (css: string) => new Set([...css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.([a-z][\w]*)/gi)].map((m) => m[1]!));

describe("the two looks of the free tools", () => {
  it("both know every class the tools use", () => {
    const old = names(file("free.module.css"));
    const site = names(file("site.module.css"));
    const used = new Set(["test-runner.tsx", "calm-tools.tsx"].flatMap((f) => [...file(f).matchAll(/\bs\.([a-zA-Z]\w*)/g)].map((m) => m[1]!)));
    for (const x of ["crisis", "crisisUrgent", "crisisIcon", ...used]) {
      expect(old.has(x), `free.module.css .${x}`).toBe(true);
      expect(site.has(x), `site.module.css .${x}`).toBe(true);
    }
  });
});
