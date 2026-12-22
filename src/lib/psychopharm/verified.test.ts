import { describe, expect, it } from "vitest";
import { DRAFT_DRUGS } from "./draft-seed";
import { DRAFT_DRUGS_EXTRA } from "./draft-extra";
import { DRAFT_LADDERS } from "./draft-ladder";
import { DRAFT_LADDERS_2 } from "./draft-ladder2";
import { DRAFT_FDA } from "./draft-fda";
import { DRAFT_FDA_2 } from "./draft-fda2";
import { DRAFT_FDA_3 } from "./draft-fda3";
import { DRAFT_FDA_4 } from "./draft-fda4";
import { DRAFT_FDA_5 } from "./draft-fda5";
import { DRAFT_FDA_6 } from "./draft-fda6";
import { drugDetail, drugList } from "./store";

const ALL_DRAFT = [
  ...DRAFT_DRUGS,
  ...DRAFT_DRUGS_EXTRA,
  ...DRAFT_LADDERS,
  ...DRAFT_LADDERS_2,
  ...DRAFT_FDA,
  ...DRAFT_FDA_2,
  ...DRAFT_FDA_3,
  ...DRAFT_FDA_4,
  ...DRAFT_FDA_5,
  ...DRAFT_FDA_6,
];

describe("psychopharm verified flag", () => {
  it("verified means human-curated, never mere source coverage", () => {
    const curated = new Set(ALL_DRAFT.map((d) => d.generic_name));
    let checked = 0;
    for (const name of drugList()) {
      const detail = drugDetail(name);
      if (!detail) continue;
      checked++;
      expect(detail.verified, `verified for ${name}`).toBe(curated.has(name));
    }
    expect(checked).toBeGreaterThan(0);
  });

  it("a curated seed drug is verified", () => {
    const name = DRAFT_DRUGS[0]!.generic_name;
    const detail = drugDetail(name);
    expect(detail).not.toBeNull();
    expect(detail!.verified).toBe(true);
  });
});
