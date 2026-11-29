import { describe, expect, it } from "vitest";
import { CASE_FILES } from "./index";
import { caseFileXp, closeCase, grade, openDoc, startToken, tokenOk, viewOf } from "./engine";
import { CF_MAX_CLAIMS, CF_MAX_SCORE } from "./types";

const DASH = new RegExp("[\\u2013\\u2014]");
const EXAMS = /\b(CUET|NET|UGC|NEET|JRF|MRCPsych|USMLE|AIIMS|PGIMER|DSM|ICD)\b/;

function texts(f: (typeof CASE_FILES)[number]): string[] {
  return [f.title, f.patient, f.setting, ...f.opening, ...f.docs.flatMap((d) => [d.title, d.from, ...d.lines]), ...f.options.flatMap((o) => [o.label, o.why]), ...f.claims.flatMap((c) => [c.text, c.why]), ...f.chain.flatMap((c) => [c.doc, c.finding, c.meaning]), f.risk, ...f.formulation, ...f.plan, ...f.errors];
}

describe("case files: content", () => {
  it("has enough cases with unique, stable ids", () => {
    expect(CASE_FILES.length).toBeGreaterThanOrEqual(40);
    const ids = CASE_FILES.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^cf-\d{2,3}$/);
  });

  it.each(CASE_FILES.map((f) => [f.id, f] as const))("%s is a full investigation", (_id, f) => {
    expect(f.opening.length).toBeGreaterThanOrEqual(2);
    expect(f.docs.length).toBeGreaterThanOrEqual(7);
    expect(f.moves).toBeLessThan(f.docs.length);
    expect(f.moves).toBeGreaterThanOrEqual(4);
    expect(new Set(f.docs.map((d) => d.id)).size).toBe(f.docs.length);
    expect(f.docs.filter((d) => d.key)).toHaveLength(2);
    for (const d of f.docs) expect(d.lines.length).toBeGreaterThan(0);
    // Options: the answer is one of them, every one has feedback, lengths are balanced.
    expect(f.options.length).toBeGreaterThanOrEqual(4);
    expect(f.options.map((o) => o.id)).toContain(f.answer);
    for (const o of f.options) expect(o.why.length).toBeGreaterThan(40);
    const lens = f.options.map((o) => o.label.length);
    expect(Math.max(...lens) / Math.min(...lens)).toBeLessThanOrEqual(1.7);
    // Claims: enough right ones to fill the picks, and real decoys; each names a real document.
    expect(f.claims.filter((c) => c.ok).length).toBeGreaterThanOrEqual(CF_MAX_CLAIMS);
    expect(f.claims.filter((c) => !c.ok).length).toBeGreaterThanOrEqual(3);
    for (const c of f.claims) {
      expect(f.docs.map((d) => d.id)).toContain(c.doc);
      expect(c.why.length).toBeGreaterThan(15);
    }
    expect(f.chain.length).toBeGreaterThanOrEqual(3);
    expect(f.formulation.length).toBeGreaterThanOrEqual(4);
    expect(f.plan.length).toBeGreaterThanOrEqual(3);
    expect(f.errors.length).toBeGreaterThanOrEqual(2);
    expect(f.risk.length).toBeGreaterThan(60);
    for (const t of texts(f)) {
      expect(t, t).not.toMatch(DASH);
      expect(t, t).not.toMatch(EXAMS);
    }
  });
});

describe("case files: rules", () => {
  const f = CASE_FILES[0];
  const t0 = startToken("u1", "r1", f);

  it("the start view carries no document text, answer or claims", () => {
    const json = JSON.stringify(viewOf(f));
    for (const d of f.docs) for (const l of d.lines) expect(json).not.toContain(l);
    for (const c of f.claims) expect(json).not.toContain(c.text);
    expect(json).not.toContain(f.options.find((o) => o.id === f.answer)!.why);
    expect(json).not.toContain('"answer"');
  });

  it("checks the token belongs to the student and the case", () => {
    expect(tokenOk(t0, "u1", f)).toBe(true);
    expect(tokenOk(t0, "u2", f)).toBe(false);
    expect(tokenOk(t0, "u1", CASE_FILES[1])).toBe(false);
    expect(tokenOk(null, "u1", f)).toBe(false);
  });

  it("limits the documents opened and stops opening once closed", () => {
    let t = t0;
    for (const d of f.docs.slice(0, f.moves)) {
      const r = openDoc(f, t, d.id);
      if ("error" in r) throw new Error(r.error);
      t = r.token;
    }
    expect(t.o).toHaveLength(f.moves);
    expect(openDoc(f, t, f.docs[f.moves].id)).toEqual({ error: "moves" });
    // Re-reading an open one is free.
    expect("doc" in openDoc(f, t, f.docs[0].id)).toBe(true);
    const closed = closeCase(f, t0).token;
    expect(openDoc(f, closed, f.docs[0].id)).toEqual({ error: "closed" });
    expect(openDoc(f, t0, "nope")).toEqual({ error: "missing" });
  });

  it("scores the diagnosis, the evidence and the key documents", () => {
    const keys = f.docs.filter((d) => d.key).map((d) => d.id);
    const good = f.claims.filter((c) => c.ok).slice(0, CF_MAX_CLAIMS).map((c) => c.id);
    const perfect = grade(f, { ...t0, o: keys, c: 1 }, f.answer, good, [f.answer]);
    expect(perfect.score).toBe(CF_MAX_SCORE);
    expect(perfect.right).toBe(true);
    const wrongDx = f.options.find((o) => o.id !== f.answer)!.id;
    const bad = f.claims.filter((c) => !c.ok).map((c) => c.id);
    const poor = grade(f, { ...t0, c: 1 }, wrongDx, bad, []);
    expect(poor.score).toBe(0);
    expect(poor.right).toBe(false);
    // Only the first picks count, unknown ids are ignored, duplicates once.
    const many = grade(f, { ...t0, c: 1 }, f.answer, [...good, ...good, "x", ...bad], []);
    expect(many.claims.filter((c) => c.picked)).toHaveLength(CF_MAX_CLAIMS);
    expect(many.parts.evidence).toBe(40);
    expect(grade(f, { ...t0, c: 1 }, f.answer, "nope", "nope").parts.evidence).toBe(0);
  });
});

describe("case files: XP", () => {
  it("pays 10 to 30 by score and never more", () => {
    expect(caseFileXp(0)).toBe(10);
    expect(caseFileXp(100)).toBe(30);
    expect(caseFileXp(999)).toBe(30);
    expect(caseFileXp(Number.NaN)).toBe(10);
  });
});

describe("case files cf-21 on: the answer does not stand out by length", () => {
  it.each(CASE_FILES.filter((f) => Number(f.id.slice(3)) >= 21).map((f) => [f.id, f] as const))("%s", (_id, f) => {
    const key = f.options.find((o) => o.id === f.answer)!.label.length;
    const others = f.options.filter((o) => o.id !== f.answer).map((o) => o.label.length);
    expect(key).toBeLessThanOrEqual(Math.max(...others));
  });
});
