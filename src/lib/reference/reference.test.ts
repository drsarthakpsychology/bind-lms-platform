import { MEDS } from "@/lib/meds";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { referenceHref, referenceSlug } from "./href";
import { DISORDERS } from "./disorders";
import { DISORDER_DEPTH } from "./disorder-depth";

describe("referenceHref", () => {
  it("makes a clean link for any topic or diagnosis", () => {
    expect(referenceHref("Bipolar II disorder")).toBe("/study/reference/bipolar-ii-disorder");
    expect(referenceHref("Alzheimer's disease")).toBe("/study/reference/alzheimers-disease");
    expect(referenceHref("  ")).toBe("/study/reference");
    expect(referenceSlug("Methylphenidate (D,L)")).toBe("methylphenidate-d-l");
  });
});

describe("disorders data", () => {
  it("every disorder has the five quick-read parts and unique slugs", () => {
    const slugs = new Set<string>();
    for (const x of DISORDERS) {
      expect(x.slug).toBe(referenceSlug(x.slug));
      expect(slugs.has(x.slug)).toBe(false);
      slugs.add(x.slug);
      expect(x.features.length).toBeGreaterThan(0);
      expect(x.criteria.length).toBeGreaterThan(0);
      expect(x.duration.length).toBeGreaterThan(0);
      expect(x.lookAlikes.length).toBeGreaterThan(0);
      expect(x.firstLine.length).toBeGreaterThan(0);
    }
  });
  it("every disorder has the deeper half: course, how common, assessment, the psychologist's part, outlook and a case", () => {
    
    for (const x of DISORDERS) {
      const d = x.deep;
      expect(d, x.slug).toBeTruthy();
      if (!d) continue;
      for (const s of [d.course, d.epidemiology, d.prognosis, d.case]) expect(s.trim().length, x.slug).toBeGreaterThan(20);
      expect(d.assessment.length, x.slug).toBeGreaterThan(0);
      expect(d.psychologist.length, x.slug).toBeGreaterThan(0);
      const text = JSON.stringify(d);
      expect(/[\u2013\u2014]/.test(text), `${x.slug} dash`).toBe(false);
      expect(/stahl|kaplan|sadock|maudsley|page \d|\b(neet|ugc|cuet)\b/i.test(text), `${x.slug} book or exam name`).toBe(false);
    }
    for (const slug of Object.keys(DISORDER_DEPTH)) expect(DISORDERS.some((x) => x.slug === slug), slug).toBe(true);
  });
  it("look-alike links point at real entries", () => {
    const slugs = new Set(DISORDERS.map((x) => x.slug));
    for (const x of DISORDERS) for (const l of x.lookAlikes) if (l.slug) expect(slugs.has(l.slug), `${x.slug} → ${l.slug}`).toBe(true);
  });
});

describe("library", () => {
  it("resolves names, aliases and abbreviations to one entry", async () => {
    const { resolveReference, referenceIndex } = await import("./data");
    expect(resolveReference("ocd")?.slug).toBe("obsessive-compulsive-disorder");
    expect(resolveReference("Generalized anxiety disorder")?.slug).toBe("generalised-anxiety-disorder");
    expect(resolveReference("sertraline")?.kind).toBe("medicine");
    expect(resolveReference("anhedonia")?.kind).toBe("term");
    expect(resolveReference("zzzz-not-a-thing")).toBeUndefined();
    const idx = referenceIndex();
    expect(new Set(idx.map((i) => i.slug)).size).toBe(idx.length);
    // Every medicine page, from the one medicine library.
    expect(idx.filter((i) => i.kind === "medicine").map((i) => i.slug).sort()).toEqual(MEDS.map((m) => m.id).sort());
    expect(idx.filter((i) => i.kind === "term").length).toBeGreaterThan(150);
  });
});
