import { describe, expect, it, vi } from "vitest";

// The reference data is server-only; the measurement runs it outside Next.
vi.mock("server-only", () => ({}));

/**
 * What the old palette host made every cold start of a signed-in page pay:
 * importing all study content, every medicine and the Quick Reference, then
 * building the search list. Measured once (round 12) and kept as a record; the
 * shell no longer imports these (see palette-host.tsx and
 * src/app/api/search/index/route.ts).
 */
describe("search list import cost (measurement)", () => {
  it("imports study, medicines and the reference index, and reports the time", async () => {
    const t0 = performance.now();
    const study = await import("@/lib/study");
    const t1 = performance.now();
    const meds = await import("@/lib/meds");
    const t2 = performance.now();
    const ref = await import("@/lib/reference/data");
    const t3 = performance.now();
    const palette = await import("./palette");
    const entries = [
      ...palette.modulePaletteEntries(study.MODULES),
      ...palette.medicinePaletteEntries(meds.MEDS),
      ...palette.referencePaletteEntries(ref.referenceIndex({ full: false })),
    ];
    const t4 = performance.now();
    const bytes = new TextEncoder().encode(JSON.stringify(entries)).length;
    process.stdout.write(
      `[import-cost] study ${Math.round(t1 - t0)} ms, meds ${Math.round(t2 - t1)} ms, reference ${Math.round(t3 - t2)} ms, build list ${Math.round(t4 - t3)} ms, ${entries.length} entries, ${Math.round(bytes / 1024)} KB JSON\n`,
    );
    expect(entries.length).toBeGreaterThan(0);
  }, 120_000);
});
