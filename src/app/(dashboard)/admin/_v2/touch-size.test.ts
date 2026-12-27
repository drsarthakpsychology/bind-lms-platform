import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { expect, it } from "vitest";

import { btn, control } from "./kit";

/** 36px is for a mouse. A wide tablet is touch, so a control never shrinks by width alone. */
it("fields and buttons shrink on a wide screen only when the pointer is a mouse", () => {
  for (const c of [control, ...Object.values(btn)]) {
    expect(c).toContain("h-11");
    expect(c).toContain("lg:pointer-fine:h-9");
  }
});

it("no admin screen shrinks a control by width alone", () => {
  const src = path.resolve(import.meta.dirname, "../../../..");
  const found: string[] = [];
  for (const dir of ["app/(dashboard)/admin", "components/admin", "components/course-end"])
    for (const f of readdirSync(path.join(src, dir), { recursive: true, encoding: "utf8" })) {
      if (!f.endsWith(".tsx") || f.includes(".test.")) continue;
      const bad = readFileSync(path.join(src, dir, f), "utf8").match(/(?<![\w:-])lg:(?:min-)?(?:h|size)-(?:8|9)(?![\w.])/g);
      if (bad) found.push(`${dir}/${f}: ${bad.join(" ")}`);
    }
  expect(found).toEqual([]);
});
