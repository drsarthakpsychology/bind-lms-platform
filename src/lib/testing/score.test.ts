import { describe, expect, it } from "vitest";
import { ALL_TOOLS as TOOLS, TOOLS as OPEN_TOOLS, findProtocol as findAny, isEnabled, toolById as toolAny } from "./tools";
const findProtocol = (id: string) => findAny(id, { includeOff: true });
const toolById = (id: string) => toolAny(id, { includeOff: true });
import {
  adaptiveScores,
  allKeyed,
  anchorTotal,
  bandOf,
  checkFields,
  convertSheet,
  practiceScaled,
  profileScores,
  ratingSafety,
  ratingTotal,
  scoreSheet,
  spanMarks,
  spanScores,
  tScore,
} from "./score";
import type { ToolDef, AdaptiveProtocol, AdaptiveTool, AnchorProtocol, AnchorTool, ProfileProtocol, ProfileTool, RatingProtocol, RatingTool, SpanProtocol, SpanTool } from "./types";
import { convertPublic, interpretPublic, protocolPublic, toolCards, toolPublic } from "./split";

describe("content shape", () => {
  it("every tool has a script, 3 to 5 checks and at least 3 protocols of varied level", () => {
    expect(TOOLS.map((t) => t.id)).toEqual(["phq9", "gad7", "audit", "hamd17", "digit-span", "adaptive", "profile"]);
    for (const t of TOOLS) {
      expect(t.script.length, t.id).toBeGreaterThan(0);
      expect(t.checks.length, t.id).toBeGreaterThanOrEqual(3);
      expect(t.checks.length, t.id).toBeLessThanOrEqual(5);
      for (const c of t.checks) expect(c.options.map((o) => o.id), c.id).toContain(c.answer);
      expect(t.protocols.length, t.id).toBeGreaterThanOrEqual(3);
      expect(new Set(t.protocols.map((p) => p.level)).size, t.id).toBeGreaterThanOrEqual(2);
      for (const p of t.protocols) {
        expect(p.interpret.options.filter((o) => o.ok), p.id).toHaveLength(1);
        expect(p.report.model.length, p.id).toBeGreaterThan(200);
      }
    }
  });

  it("a tool that is off is kept but cannot be opened (AUDIT until WHO permission)", () => {
    expect(TOOLS.map((t) => t.id)).toContain("audit");
    expect(isEnabled("audit")).toBe(false);
    expect(OPEN_TOOLS.map((t) => t.id)).not.toContain("audit");
    expect(toolAny("audit")).toBeNull();
    expect(findAny("audit-anil")).toBeNull();
    expect(toolCards().map((t) => t.id)).not.toContain("audit");
    expect(toolAny("phq9")?.id).toBe("phq9");
  });

  it("ids are unique and findable", () => {
    const ids = TOOLS.flatMap((t) => t.protocols.map((p) => p.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(findProtocol(id)?.protocol.id).toBe(id);
    expect(findProtocol("nope")).toBeNull();
    expect(toolById("phq9")?.name).toBe("PHQ-9");
  });

  it("every sheet has unique field ids and keys inside their own input", () => {
    for (const t of TOOLS)
      for (const p of t.protocols) {
        const keys = [...allKeyed(scoreSheet(t, p)), ...convertSheet(t, p).fields];
        const s = allKeyed(scoreSheet(t, p)).map((k) => k.id);
        expect(new Set(s).size, p.id).toBe(s.length);
        for (const k of keys) {
          if (k.input.kind === "choice") expect(k.input.options.map((o) => o.id), `${p.id} ${k.id}`).toContain(k.answer);
          else {
            expect(typeof k.answer, `${p.id} ${k.id}`).toBe("number");
            expect(k.answer as number).toBeGreaterThanOrEqual(k.input.min);
            expect(k.answer as number).toBeLessThanOrEqual(k.input.max);
          }
        }
      }
  });
});

describe("the scorer reproduces every keyed protocol", () => {
  const rating = TOOLS.filter((t) => t.kind === "rating") as unknown as (RatingTool & { id: string })[];
  for (const t of rating)
    for (const p of t.protocols)
      it(`${t.id} ${p.id}`, () => {
        expect(p.answers).toHaveLength(t.items.length);
        if (p.said) expect(p.said).toHaveLength(t.items.length);
        const total = ratingTotal(t, p);
        expect(total).toBe(p.expect.total);
        expect(bandOf(t.bands, total)?.label).toBe(p.expect.band);
        if (p.expect.safety !== undefined) expect(ratingSafety(t, p)).toBe(p.expect.safety);
        if (p.expect.auditC !== undefined) {
          const sheet = allKeyed(scoreSheet(t as never, p));
          expect(sheet.find((k) => k.id === "auditc")?.answer).toBe(p.expect.auditC);
        }
      });

  const hamd = toolById("hamd17") as unknown as AnchorTool;
  for (const p of hamd.protocols as AnchorProtocol[])
    it(`hamd17 ${p.id}`, () => {
      expect(p.extract).toHaveLength(17);
      expect(p.ratings).toHaveLength(17);
      expect(p.why).toHaveLength(17);
      p.ratings.forEach((r, i) => expect(hamd.items[i].anchors.map((a) => a.score), `item ${i + 1}`).toContain(r));
      expect(anchorTotal(p)).toBe(p.expect.total);
      expect(bandOf(hamd.bands, anchorTotal(p))?.label).toBe(p.expect.band);
      expect(p.ratings[2] > 0).toBe(p.expect.safety);
    });

  const span = toolById("digit-span") as unknown as SpanTool;
  for (const p of span.protocols as SpanProtocol[])
    it(`digit span ${p.id}`, () => {
      const s = spanScores(span, p);
      expect({ forward: s.forward, backward: s.backward, total: s.total, longestForward: s.longestForward, longestBackward: s.longestBackward, scaled: s.scaled }).toEqual(p.expect);
    });

  const ad = toolById("adaptive") as unknown as AdaptiveTool;
  for (const p of ad.protocols as AdaptiveProtocol[])
    it(`adaptive ${p.id}`, () => {
      const asked = ad.items.filter((i) => i.level >= p.from && i.level <= p.to).map((i) => i.id);
      expect(Object.keys(p.reports).sort()).toEqual(asked.sort());
      expect(adaptiveScores(ad, p)).toEqual({ basal: p.expect.basal, credits: p.expect.credits, socialAgeMonths: p.expect.socialAgeMonths, sq: p.expect.sq, band: p.expect.band });
    });

  const pr = toolById("profile") as unknown as ProfileTool;
  for (const p of pr.protocols as ProfileProtocol[])
    it(`profile ${p.id}`, () => {
      const s = profileScores(pr, p);
      expect(s.readable).toBe(p.expect.readable);
      expect(s.raised).toEqual(p.expect.raised);
      expect(s.t).toEqual(p.expect.t);
      // The raw scores in the convert step agree with the profile itself.
      p.raw.forEach((r, i) => expect(s.t[i]).toBe(p.scales[r.scale]));
    });
});

describe("scoring rules", () => {
  it("digit span: swaps fail, reverse order passes backward, and nothing counts after the stop", () => {
    const form: [string, string][] = [
      ["1 2", "3 4"],
      ["5 6 7", "8 9 1"],
      ["2 3 4 5", "6 7 8 9"],
    ];
    expect(spanMarks(form, [["1 2", "4 3"], ["7 6 5", "1 9 8"], ["2 3 4 5", null]], false)).toEqual([[1, 0], [0, 0], ["x", "x"]]);
    expect(spanMarks(form, [["2 1", "4 3"], ["7 6 5", "8 9 1"], ["5 4 3 2", "9 8 7 6"]], true)).toEqual([[1, 1], [1, 0], [1, 1]]);
  });

  it("digit span: one failed trial and one not given stops the form", () => {
    const form: [string, string][] = [
      ["1 2", "3 4"],
      ["5 6 7", "8 9 1"],
      ["2 3 4 5", "6 7 8 9"],
    ];
    expect(spanMarks(form, [["1 2", "3 4"], ["5 7 6", null], ["2 3 4 5", "6 7 8 9"]], false)).toEqual([[1, 1], [0, "x"], ["x", "x"]]);
    // One passed and one not given does not stop it.
    expect(spanMarks(form, [["1 2", null], ["5 6 7", "8 9 1"], ["2 3 4 5", "6 7 8 9"]], false)).toEqual([[1, "x"], [1, 1], [1, 1]]);
  });

  it("adaptive: every case passes its starting level in full, and the scorer never assumes a lower one", () => {
    const ad = toolById("adaptive") as unknown as AdaptiveTool;
    for (const p of ad.protocols as AdaptiveProtocol[]) {
      const start = ad.items.filter((i) => i.level === p.from);
      expect(start.every((i) => p.reports[i.id]?.pass === true), p.id).toBe(true);
    }
    const first = ad.protocols[0] as AdaptiveProtocol;
    const broken = { ...first, reports: { ...first.reports, [`y${first.from}-1`]: { said: "No.", pass: false } } };
    expect(() => adaptiveScores(ad, broken)).toThrow(/no basal level/);
    // The tool page lists it as not available instead of failing.
    const pub = toolPublic({ ...(ad as unknown as ToolDef), protocols: [broken, ...ad.protocols.slice(1)] } as ToolDef);
    expect(pub.protocols.find((x) => x.id === first.id)?.unavailable).toBe(true);
    expect(pub.protocols.filter((x) => !x.unavailable)).toHaveLength(ad.protocols.length - 1);
  });

  it("practice scaled scores stay in 1 to 19 and T-scores follow the formula", () => {
    expect(practiceScaled(0, 18, 4)).toBe(1);
    expect(practiceScaled(30, 13, 4)).toBe(19);
    expect(practiceScaled(18, 18, 4)).toBe(10);
    expect(tScore(22, 12, 5)).toBe(70);
  });

  it("AUDIT items 9 and 10 score 0, 2 or 4 and skipped items score 0", () => {
    const audit = toolById("audit") as unknown as RatingTool;
    expect(audit.items[8].options.map((o) => o.points)).toEqual([0, 2, 4]);
    expect(audit.items[9].options.map((o) => o.points)).toEqual([0, 2, 4]);
    const anil = findProtocol("audit-anil")!.protocol as RatingProtocol;
    const sheet = allKeyed(scoreSheet(audit as never, anil));
    expect(sheet.find((k) => k.id === "i5")?.answer).toBe(0);
    expect(sheet.find((k) => k.id === "i9")?.answer).toBe(4);
  });

  it("PHQ-9: a margin note needs the risk step even with item 9 at 0", () => {
    const phq = toolById("phq9") as unknown as RatingTool;
    const fatima = findProtocol("phq9-fatima")!.protocol as RatingProtocol;
    expect(fatima.answers[8]).toBe(0);
    expect(ratingSafety(phq, fatima)).toBe(true);
    expect(ratingSafety(phq, { ...fatima, riskNote: false })).toBe(false);
  });

  it("checkFields marks numbers with tolerance and choices exactly", () => {
    const { tool, protocol } = findProtocol("phq9-neha")!;
    const keys = allKeyed(scoreSheet(tool, protocol));
    const perfect = Object.fromEntries(keys.map((k) => [k.id, k.answer]));
    expect(checkFields(keys, perfect).passed).toBe(true);
    const r = checkFields(keys, { ...perfect, total: 12, i1: "2" });
    expect(r.passed).toBe(false);
    expect(r.rows.find((x) => x.id === "total")?.ok).toBe(false);
    expect(r.rows.find((x) => x.id === "i1")?.ok).toBe(true);
    expect(checkFields(keys, {}).right).toBe(0);
    const pr = findProtocol("pr-priya")!;
    const conv = convertSheet(pr.tool, pr.protocol).fields;
    const ok = Object.fromEntries(conv.map((k) => [k.id, k.answer]));
    expect(checkFields(conv, { ...ok, t0: 75 }).passed).toBe(true);
    expect(checkFields(conv, { ...ok, t0: 76 }).passed).toBe(false);
  });
});

describe("what the browser gets", () => {
  it("public shapes carry no keys, reasons or model paragraphs", () => {
    for (const t of TOOLS) {
      const json = JSON.stringify(toolPublic(t));
      expect(json).not.toMatch(/"(answer|why|ok|model|ratings|answers|reports|expect)":/);
      for (const c of t.checks) expect(json).not.toContain(c.why);
      for (const p of t.protocols) {
        expect(json).not.toContain(p.report.model.slice(0, 60));
        for (const o of p.interpret.options) expect(json).not.toContain(o.why);
      }
    }
  });

  it("the public sheets match the keyed sheets field for field", () => {
    for (const t of TOOLS)
      for (const p of t.protocols) {
        const pub = protocolPublic(t, p);
        expect(pub.score.flatMap((g) => g.fields.map((f) => f.id))).toEqual(allKeyed(scoreSheet(t, p)).map((k) => k.id));
        expect(convertPublic(t, p).fields.map((f) => f.id)).toEqual(convertSheet(t, p).fields.map((k) => k.id));
        expect(JSON.stringify(convertPublic(t, p))).not.toMatch(/"(answer|why|tol|show)":/);
        expect(JSON.stringify(interpretPublic(p))).not.toMatch(/"(ok|why)":/);
        // Step 2's page carries nothing from steps 3 and 4.
        const json = JSON.stringify(pub);
        expect(json).not.toContain(p.interpret.prompt);
        for (const f of convertSheet(t, p).fields) expect(json).not.toContain(f.label);
      }
  });

  it("practice tables say so", () => {
    for (const id of ["digit-span", "adaptive"]) {
      const t = toolById(id)!;
      const tables = convertSheet(t, t.protocols[0]).tables;
      expect(tables.every((x) => x.practice)).toBe(true);
    }
  });
});
