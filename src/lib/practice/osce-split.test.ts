import { describe, expect, it } from "vitest";
import { SEED_OSCE_STATIONS } from "./osce";
import { osceDebriefOf, osceStartOf } from "./osce-split";

describe("OSCE station split", () => {
  it("the start leaves out the role brief, the hidden cues and the walk-through", () => {
    for (const s of SEED_OSCE_STATIONS) {
      const start = osceStartOf(s);
      expect("role_brief" in start || "cues" in start || "walk" in start, s.id).toBe(false);
      expect(start.checklist).toEqual(s.checklist);
      expect(start.task).toBe(s.task);
      const text = JSON.stringify(start);
      if (s.role_brief) expect(text.includes(s.role_brief), s.id).toBe(false);
      for (const c of s.cues ?? []) expect(text.includes(c.says), s.id).toBe(false);
    }
  });
  it("the debrief carries them back", () => {
    const s = SEED_OSCE_STATIONS.find((x) => x.cues?.length && x.walk?.length && x.role_brief)!;
    expect(s).toBeTruthy();
    expect(osceDebriefOf(s)).toEqual({ id: s.id, role_brief: s.role_brief, cues: s.cues, walk: s.walk });
    expect({ ...osceStartOf(s), ...osceDebriefOf(s) }).toEqual(s);
  });
});
