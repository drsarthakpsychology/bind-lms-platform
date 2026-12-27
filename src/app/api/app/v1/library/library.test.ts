import { beforeEach, describe, expect, it, vi } from "vitest";
import { G, resetGuard } from "@/lib/app-api/test-guard";
import { appReq, noParams, params, profileRow, read } from "@/lib/app-api/test-kit";

const h = vi.hoisted(() => ({ doc: vi.fn(async () => null as unknown) }));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, unstable_cache: (fn: unknown) => fn }));
vi.mock("@/lib/supabase/server", async () => (await import("@/lib/app-api/test-guard")).supabaseMock());
vi.mock("@/lib/app-api/supabase", async () => (await import("@/lib/app-api/test-guard")).statelessMock());
vi.mock("@/lib/flags", async () => (await import("@/lib/app-api/test-guard")).flagsMock());
vi.mock("@/lib/access/blocks", async () => (await import("@/lib/app-api/test-guard")).blocksMock());
vi.mock("@/lib/rate-limit", async () => (await import("@/lib/app-api/test-guard")).rateMock());
vi.mock("@/lib/rate-limit-fast", async () => (await import("@/lib/app-api/test-guard")).fastRateMock());
vi.mock("@/lib/psychopharm/published-doc", () => ({ getPublishedMedicationDocument: h.doc }));

import { clearDeviceCache } from "@/lib/app-api/devices";
import { MEDS, medById } from "@/lib/meds";
import { SECTION_ORDER } from "@/lib/meds/sections";
import { drugList } from "@/lib/psychopharm/store";
import { slugOf } from "@/lib/app-api/library";
import { GET as meds } from "./medicines/route";
import { GET as cls } from "./medicines/classes/[classId]/route";
import { GET as med } from "./medicines/[medId]/route";
import { GET as many } from "./medicines/pages/route";
import { GET as refHome } from "./reference/route";
import { GET as refSearch } from "./reference/search/route";
import { GET as refCompare } from "./reference/compare/route";
import { GET as refDrug } from "./reference/[slug]/route";
import { GET as terms } from "./terms/route";
import { GET as term } from "./terms/[slug]/route";
import { GET as cases } from "./cases/route";
import { referenceIndex } from "@/lib/reference/data";

beforeEach(() => {
  resetGuard();
  clearDeviceCache();
  h.doc.mockReset();
  h.doc.mockResolvedValue(null);
});

describe("medicines", () => {
  it("lists every medicine with its usual dose, in the app's names too", async () => {
    const r = await read(await meds(appReq("/library/medicines"), noParams));
    expect(r.data.rows).toHaveLength(MEDS.length);
    expect(r.data.classes).toEqual(r.data.groups);
    const first = r.data.rows[0];
    expect(first).toMatchObject({ id: MEDS[0].id, name: MEDS[0].name, className: MEDS[0].cls, dose: expect.any(String) });
    expect(first.keyDose).toBe(first.dose);
  });

  it("filters with the website's search rule and by group", async () => {
    const m = MEDS[0];
    const r = await read(await meds(appReq(`/library/medicines?q=${encodeURIComponent(m.name)}`), noParams));
    expect(r.data.rows.map((x: { id: string }) => x.id)).toContain(m.id);
    const g = await read(await meds(appReq(`/library/medicines?group=${encodeURIComponent(m.group)}`), noParams));
    expect(g.data.rows.every((x: { group: string }) => x.group === m.group)).toBe(true);
  });

  it("a medicine page is the website's own section plan, with one picture and its family", async () => {
    for (const id of ["sertraline", "lithium", "disulfiram"]) {
      const p = await read(await med(appReq(`/library/medicines/${id}`), params({ medId: id })));
      const sections: { id: string; points: string[]; open: boolean; diagrams?: unknown[] }[] = p.data.sections;
      expect(sections.map((s) => s.id)).toEqual([...SECTION_ORDER]);
      // Older app builds draw a section from its lines alone.
      expect(sections.every((s) => Array.isArray(s.points))).toBe(true);
      expect(sections.flatMap((s) => s.diagrams ?? []).length).toBe(id === "disulfiram" ? 0 : 1);
      const doses = p.data.sections.at(-1);
      expect(doses.doses).toHaveLength(medById(id)!.doses.length);
      expect(doses).toMatchObject({ take: [], defaultDose: medById(id)!.defaultDose });
      expect(p.data).toMatchObject({ v: 1, med: { id }, family: { id: expect.any(String), name: expect.any(String) } });
      expect(p.data.study === null || p.data.study.target.screen === "studyModule").toBe(true);
    }
  });

  it("many pages at once are the same pages as one by one; unknown ids are left out, never more than twenty", async () => {
    const ids = ["sertraline", "lithium"];
    const r = await read(await many(appReq(`/library/medicines/pages?ids=${ids.join(",")},nothing-such,lithium`), noParams));
    const one = await Promise.all(ids.map(async (id) => (await read(await med(appReq(`/library/medicines/${id}`), params({ medId: id })))).data));
    expect(r.data).toEqual({ v: 1, pages: one });
    const all = await read(await many(appReq(`/library/medicines/pages?ids=${MEDS.map((m) => m.id).join(",")}`), noParams));
    expect(all.data.pages).toHaveLength(20);
    expect((await read(await many(appReq("/library/medicines/pages"), noParams))).data.pages).toEqual([]);
  });

  it("an old name opens the same medicine; a family page is sent whole", async () => {
    expect((await read(await med(appReq("/library/medicines/flupenthixol"), params({ medId: "flupenthixol" })))).data.id).toBe("flupentixol");
    const c = await read(await cls(appReq("/library/medicines/classes/antipsychotics"), params({ classId: "antipsychotics" })));
    expect(c.data).toMatchObject({ v: 1, id: "antipsychotics", danger: [{ key: "now" }, { key: "sameDay" }, { key: "slow" }] });
    expect(c.data.rows.length).toBeGreaterThan(5);
    expect((await read(await cls(appReq("/library/medicines/classes/nope"), params({ classId: "nope" })))).status).toBe(404);
    const list = await read(await meds(appReq("/library/medicines"), noParams));
    expect(list.data.families.map((f: { id: string }) => f.id)).toContain("ssri-snri");
  });

  it("unknown medicine is not found; Medicines switched off or lectures-only is closed", async () => {
    expect((await read(await med(appReq("/library/medicines/nope"), params({ medId: "nope" })))).status).toBe(404);
    G.blocks = ["medicines"];
    expect((await read(await meds(appReq("/library/medicines"), noParams))).error?.code).toBe("access_block");
    expect((await read(await refHome(appReq("/library/reference"), noParams))).error?.code).toBe("access_block");
    G.blocks = [];
    G.db.tables.profiles[0] = profileRow({ scope: "lectures_only" });
    expect((await read(await meds(appReq("/library/medicines"), noParams))).error?.code).toBe("scope");
  });
});

describe("psychopharmacology reference", () => {
  const first = drugList()[0];
  const second = drugList()[1];

  it("home groups the main library's medicines by what they act on", async () => {
    const r = await read(await refHome(appReq("/library/reference"), noParams));
    expect(r.data.drugs).toHaveLength(MEDS.length);
    expect(r.data.byMechanism.find((g: { tag: string }) => g.tag === "Serotonin pump (SERT)").drugs.map((d: { slug: string }) => d.slug)).toContain("sertraline");
    expect(r.data.notice).toMatch(/Educational/);
  });

  it("the older library is closed to students", async () => {
    expect((await read(await refSearch(appReq("/library/reference/search?q=sert"), noParams))).status).toBe(404);
    expect((await read(await refDrug(appReq(`/library/reference/${slugOf(first)}`), params({ slug: slugOf(first) })))).status).toBe(404);
    expect((await read(await refCompare(appReq(`/library/reference/compare?drugs=${slugOf(first)},${slugOf(second)}`), noParams))).status).toBe(404);
  });

  it("search, one medicine without sources, and compare, for an admin", async () => {
    G.db.tables.profiles[0] = profileRow({ role: "admin" });
    const s = await read(await refSearch(appReq(`/library/reference/search?q=${encodeURIComponent(first.slice(0, 4))}`), noParams));
    expect(Array.isArray(s.data.items)).toBe(true);
    const d = await read(await refDrug(appReq(`/library/reference/${slugOf(first)}`), params({ slug: slugOf(first) })));
    expect(d.data).toMatchObject({ name: first, document: null });
    expect(d.data.detail).not.toHaveProperty("source_id");
    expect(d.data.detail).not.toHaveProperty("source_title");
    const c = await read(await refCompare(appReq(`/library/reference/compare?drugs=${slugOf(first)},${slugOf(second)}`), noParams));
    expect(c.data.drugs.map((x: { name: string }) => x.name)).toEqual([first, second]);
    expect(c.data.fields[0]).toEqual({ key: "class", label: "Class" });
    expect((await read(await refCompare(appReq(`/library/reference/compare?drugs=${slugOf(first)}`), noParams))).status).toBe(400);
    expect((await read(await refDrug(appReq("/library/reference/nope-x"), params({ slug: "nope-x" })))).status).toBe(404);
  });

  it("a published document is sent without hidden blocks or sources", async () => {
    G.db.tables.profiles[0] = profileRow({ role: "admin" });
    h.doc.mockResolvedValue({ generic_name: first, sections: [{ id: "s", title: "Uses", blocks: [{ id: "b2", type: "note", value: "two", order: 2, sources: [{ title: "Book" }] }, { id: "b1", type: "note", value: "one", order: 1, sources: [] }, { id: "b3", type: "note", value: "x", order: 3, hidden: true, sources: [] }] }] });
    const d = await read(await refDrug(appReq(`/library/reference/${slugOf(first)}`), params({ slug: slugOf(first) })));
    expect(d.data.document.sections[0].blocks).toEqual([
      { id: "b1", type: "note", value: "one", data: null },
      { id: "b2", type: "note", value: "two", data: null },
    ]);
  });
});

describe("Quick reference and case library", () => {
  it("the Quick reference index, search and one entry", async () => {
    const all = referenceIndex();
    const r = await read(await terms(appReq("/library/terms"), noParams));
    expect(r.data.items).toHaveLength(all.length);
    const one = all[0];
    const s = await read(await terms(appReq(`/library/terms?q=${encodeURIComponent(one.label)}`), noParams));
    expect(s.data.items.map((x: { slug: string }) => x.slug)).toContain(one.slug);
    expect((await read(await term(appReq(`/library/terms/${one.slug}`), params({ slug: one.slug })))).data.entry).toBeTruthy();
    expect((await read(await term(appReq("/library/terms/nope-nope"), params({ slug: "nope-nope" })))).status).toBe(404);
  });

  it("the case library stays closed while its flag is off; Study off closes the Quick reference", async () => {
    expect((await read(await cases(appReq("/library/cases"), noParams))).error?.code).toBe("feature_off");
    G.flags = { learn: "off" };
    expect((await read(await terms(appReq("/library/terms"), noParams))).error?.code).toBe("feature_off");
  });
});
