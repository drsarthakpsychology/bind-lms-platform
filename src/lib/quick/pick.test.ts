import { describe, expect, it } from "vitest";
import { seededRng, type HistoryRow } from "@/lib/history/order";
import type { Card } from "./cards";
import { MAX_AGAIN, pickCards, stageFrom, startStage, weakTopics, type Books } from "./pick";
import type { CardTopic } from "./types";

const NOW = 10_000_000;
const card = (item: string, topic: CardTopic, level = 1, more: Partial<Card> = {}): Card => ({ tool: "blitz", item, group: item, topic, level, prompt: item, make: () => ["a", "b"], why: "because", ...more });
const TOPICS: CardTopic[] = ["medicines", "disorders", "clinic", "law", "words"];
const cards = TOPICS.flatMap((t) => Array.from({ length: 20 }, (_, i) => card(`${t}${i}`, t, (i % 5) + 1)));
const row = (item: string, ok: boolean): HistoryRow => ({ item, seen: 1, ok, at: NOW - 100, due: ok ? NOW + 1e9 : NOW - 50 });
const book = (rows: HistoryRow[]): Books => new Map([["blitz", new Map(rows.map((r) => [r.item, r]))]]);
const pick = (books: Books, o: Partial<Parameters<typeof pickCards>[1]> = {}) => pickCards(cards, { topic: "all", stage: 1, books, now: NOW, rng: seededRng(3), ...o });

describe("what comes next", () => {
  it("a new student gets ten easy questions over every topic", () => {
    const r = pick(new Map());
    expect(r).toHaveLength(10);
    expect(r.every((c) => c.level <= 2)).toBe(true);
    expect(new Set(r.map((c) => c.topic)).size).toBe(TOPICS.length);
  });

  it("brings back what was wrong, a few at a time, never first", () => {
    const wrong = Array.from({ length: 9 }, (_, i) => row(`law${i}`, false));
    for (let s = 1; s < 8; s++) {
      const r = pick(book(wrong), { rng: seededRng(s) });
      const again = r.filter((c) => wrong.some((w) => w.item === c.item));
      expect(again).toHaveLength(MAX_AGAIN);
      expect(wrong.some((w) => w.item === r[0]!.item)).toBe(false);
    }
  });

  it("leans on the weakest topic", () => {
    const h = book([...Array.from({ length: 5 }, (_, i) => ({ ...row(`words${i}`, false), due: NOW + 1000 })), ...Array.from({ length: 5 }, (_, i) => row(`law${i}`, true))]);
    expect([...weakTopics(cards, h)]).toEqual(["words"]);
    expect(pick(h).filter((c) => c.topic === "words").length).toBeGreaterThanOrEqual(3);
  });

  it("keeps right answers out while anything new is left", () => {
    const done = cards.slice(0, 80).map((c) => row(c.item, true));
    const r = pick(book(done), { stage: 3 });
    expect(r.every((c) => !done.some((d) => d.item === c.item))).toBe(true);
    // All done: the round is still full.
    expect(pick(book(cards.map((c) => row(c.item, true))))).toHaveLength(10);
  });

  it("asks one topic when the student chose it", () => {
    expect(pick(new Map(), { topic: "medicines" }).every((c) => c.topic === "medicines")).toBe(true);
  });

  it("never asks two questions about one patient, nor the second before the first", () => {
    const pair = [card("p1", "apart", 1, { group: "p" }), card("p1:tell", "apart", 1, { group: "p", after: "p1" })];
    const run = (books: Books) => pickCards(pair, { topic: "all", stage: 1, books, now: NOW, rng: seededRng(1) }).map((c) => c.item);
    expect(run(new Map())).toEqual(["p1"]);
    expect(run(book([row("p1", true)]))).toEqual(["p1:tell"]);
  });

  it("an old whole-set miss counts for its parts", () => {
    const parts = [card("chain:x:cls", "medicines", 1, { parent: "chain:x" }), card("n1", "medicines"), card("n2", "medicines")];
    const r = pickCards(parts, { topic: "all", stage: 1, books: book([row("chain:x", false)]), now: NOW, rng: seededRng(1), size: 2 });
    expect(r.map((c) => c.item)).toContain("chain:x:cls");
  });

  it("goes up after three good rounds and down after a poor one", () => {
    const g = (stage: number, score = 0.9) => ({ stage, score });
    expect(stageFrom([])).toBe(1);
    expect(stageFrom([g(1), g(1)])).toBe(1);
    expect(stageFrom([g(1), g(1), g(1)])).toBe(2);
    expect(stageFrom([g(1), g(1, 0.5), g(1), g(1)])).toBe(1);
    expect(stageFrom([g(2), g(2, 0.3)])).toBe(1);
    expect(stageFrom([g(3), g(3), g(3), g(3)])).toBe(3);
  });

  it("someone who did well in the old games starts higher", () => {
    expect(startStage(cards, book(cards.slice(0, 50).map((c) => row(c.item, true))))).toBe(2);
    expect(startStage(cards, book(cards.slice(0, 50).map((c) => row(c.item, false))))).toBe(1);
  });
});
