import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { EXPERIMENTS } from "./experiments";
import { WEB_EXPERIMENTS } from "./experiments3";
import { experimentsFull, LAB_SOURCES, sourcesFor, webExperimentsFull, withSources } from "./sources";

describe("Lab sources (server only)", () => {
  it("has an entry for every experiment, with studies and review notes", () => {
    for (const e of WEB_EXPERIMENTS) {
      const s = LAB_SOURCES[e.id];
      expect(s, e.id).toBeDefined();
      expect(s.refs.length, e.id).toBeGreaterThan(0);
      expect(s.review.length, e.id).toBeGreaterThan(0);
      expect(s.bookRefs, e.id).toEqual([]);
    }
    expect(Object.keys(LAB_SOURCES)).toHaveLength(WEB_EXPERIMENTS.length);
  });

  it("joins the sources back in, so the app and the admin page get what they got before", () => {
    const e = EXPERIMENTS[0];
    const full = withSources(e);
    expect(Object.keys(full).sort()).toEqual([...Object.keys(e), "refs", "bookRefs", "review"].sort());
    expect(full.refs).toBe(LAB_SOURCES[e.id].refs);
    expect(experimentsFull()).toHaveLength(12);
    expect(webExperimentsFull()).toHaveLength(WEB_EXPERIMENTS.length);
  });

  it("gives empty lists for an unknown id rather than failing", () => {
    expect(sourcesFor("nope")).toEqual({ refs: [], bookRefs: [], review: [] });
  });
});
