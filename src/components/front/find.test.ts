import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({ revalidateTag: vi.fn(), unstable_cache: (fn: unknown) => fn }));

import { apart, find, ready } from "../../../public/front/find.js";
import { firstFacts, frontView } from "@/lib/front/facts";
import { searchList } from "@/lib/front/search-list";
import { questionGroups } from "./questions";
import { TOPICS } from "./topics";

const v = frontView(firstFacts(Date.parse("2026-12-28T10:00:00+05:30")), Date.parse("2026-12-28T10:00:00+05:30"));
const items = questionGroups(v).flatMap((g) => g.items);
const list = ready(searchList(v));
const best = (typed: string, n = 3) => find(list, typed).slice(0, n).map((x: { id?: string; q: string }) => x.id ?? x.q);

describe("the questions", () => {
  it("stand once each, are short, promise nothing and show no price", () => {
    expect(items.length).toBeGreaterThan(110);
    expect(new Set(items.map((x) => x.id)).size).toBe(items.length);
    expect(new Set(items.map((x) => x.q.toLowerCase())).size).toBe(items.length);
    for (const x of items) {
      expect(x.a.length, x.q).toBeLessThan(280);
      expect(`${x.q} ${x.a}`, x.q).not.toMatch(/[\u2013\u2014]|\u20b9|\bRs\b|[Ii]nstal|mental health leave|undefined|null/);
      expect(x.a, x.q).not.toMatch(/\d+ seats? left/);
    }
  });
  it("every topic of the map finds its questions", () => {
    for (const t of TOPICS) {
      for (const g of t.groups ?? []) expect(questionGroups(v).some((x) => x.id === g), g).toBe(true);
      for (const q of t.only ?? []) expect(items.some((x) => x.id === q), q).toBe(true);
    }
  });
});

describe("the search", () => {
  it.each([
    ["fees", "cost"], ["fee kitni hai", "cost"], ["how much money", "cost"], ["paisa", "cost"], ["cost of internship", "cost"],
    ["certificate valid?", "valid"], ["certifcate valid", "valid"], ["is it online", "is-online"], ["onlin", "is-online"],
    ["rci", "rci"], ["ignou", "ignou"], ["240 hours", "hours"], ["real patients", "real"], ["refund", "refund"], ["money back", "refund"],
    ["emi", "parts"], ["installment", "parts"], ["when does it start", "start"], ["batch 3", "start"], ["start date", "start"],
    ["exam in college", "exams"], ["parents", "parents"], ["girls safe", "women"], ["safe", "safe"], ["leave", "leave"],
    ["who teaches", "who-teaches"], ["faculty", "who-teaches"], ["job", "job"], ["placement", "job"], ["stipend", "paid"],
    ["12th", "degree"], ["non psychology background", "working"], ["age limit", "age"], ["iphone", "phone"], ["app", "app"], ["recordings", "recordings"],
    ["internship leter", "letter"], ["will my college accept", "accept"], ["address", "where"], ["kahan hai", "where"], ["discount", "discount"],
    ["scolarship", "discount"], ["gst", "gst"], ["how to apply", "join"], ["timing", "when-sessions"], ["hypnosis", "hypnotherapy"],
    ["watch only", "watch"], ["medicines", "why-medicines"], ["fail", "fail"], ["zoom", "online-how"], ["workshop", "workshops"], ["i am depressed", "therapy-for-me"],
  ])("%s", (typed, id) => expect(best(typed), typed).toContain(id));
  it("also finds what stands in the syllabus", () => {
    expect(best("schizophrenia", 2)).toContain("Schizophrenia");
    expect(best("gestalt", 2)).toContain("Gestalt");
    expect(best("lithium", 3)).toContain("Mood stabilisers");
  });
  it("says nothing when nothing fits", () => {
    for (const x of ["", " ", "x", "biryani recipe", "cricket score", "qwertyuiop"]) expect(best(x), x).toEqual([]);
  });
  it("counts slips of the finger", () => {
    expect([apart("letter", "leter"), apart("form", "from"), apart("abc", "abcdef")]).toEqual([1, 1, 3]);
  });
});
