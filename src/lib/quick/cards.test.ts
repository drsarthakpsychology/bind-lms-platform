import { describe, expect, it } from "vitest";
import { BLITZ_QUESTIONS } from "@/lib/games/blitz/questions";
import { DUEL_ITEMS } from "@/lib/games/duel/items";
import { BOARDS } from "@/lib/games/sort/boards";
import { CHAIN_DRUGS, MYSTERIES, PUZZLES, REVIEWS } from "@/lib/games-sims/rx/content";
import { HISTORY_TOOLS } from "@/lib/history/order";
import { TERM_CARDS } from "@/lib/learn/terms-round";
import { LANDMARK_CASES } from "@/lib/landmark/cases";
import { allCards, cardByKey, cardKey, namesItself, shownOptions, whyNotOf } from "./cards";
import { QUIZ_TOPICS } from "./types";

const cards = allCards();
const count = (tool: string) => cards.filter((c) => c.tool === tool).length;

describe("quick quiz cards", () => {
  it("loses nothing of the games that were merged into it", () => {
    expect(count("blitz")).toBe(BLITZ_QUESTIONS.length);
    expect(count("duel")).toBe(DUEL_ITEMS.length * 2);
    expect(count("say-it")).toBe(TERM_CARDS.length);
    expect(count("rx")).toBe(CHAIN_DRUGS.length * 4 + MYSTERIES.length + PUZZLES.length + REVIEWS.length);
    expect(cards.filter((c) => c.tool === "sort" && !c.item.includes("/rule:")).length).toBe(BOARDS.length * 16);
    expect(count("landmark")).toBe(LANDMARK_CASES.reduce((n, c) => n + c.quiz.length, 0));
  });

  it("has unique ids that fit the answer history", () => {
    expect(new Set(cards.map(cardKey)).size).toBe(cards.length);
    for (const c of cards) {
      expect(HISTORY_TOOLS).toContain(c.tool);
      expect(c.item.length).toBeLessThanOrEqual(200);
    }
  });

  it("covers every topic a student can pick", () => {
    for (const t of QUIZ_TOPICS) if (t.id !== "all") expect(cards.filter((c) => c.topic === t.id).length, t.id).toBeGreaterThan(30);
  });

  it("shows two to six different options with the right one among them, the same every time", () => {
    for (const c of cards)
      for (const seed of [1, 77]) {
        const a = shownOptions(c, seed);
        expect(a.options.length, cardKey(c)).toBeGreaterThanOrEqual(2);
        expect(a.options.length, cardKey(c)).toBeLessThanOrEqual(6);
        expect(new Set(a.options).size, cardKey(c)).toBe(a.options.length);
        expect(a.options[a.answer], cardKey(c)).toBeTruthy();
        expect(shownOptions(c, seed)).toEqual(a);
      }
  });

  it("does not leave the right answer in one place", () => {
    const places = new Set(Array.from({ length: 30 }, (_, i) => shownOptions(cardByKey("duel|du-01")!, i).answer));
    expect(places.size).toBe(4);
  });

  it("keeps a scale of numbers and a closing option such as none of these in place", () => {
    const base = { ...cardByKey("duel|du-01")!, tf: undefined };
    const card = (written: string[], answer: number) => ({ ...base, written, make: () => [written[answer]!, ...written.filter((_, i) => i !== answer)] });
    for (const seed of [1, 2, 3, 4, 5]) {
      expect(shownOptions(card(["5%", "10%", "20%", "40%"], 2), seed)).toEqual({ options: ["5%", "10%", "20%", "40%"], answer: 2 });
      expect(shownOptions(card(["Fear", "Anger", "Shame", "None of these"], 1), seed).options[3]).toBe("None of these");
    }
  });

  it("says why, and never blames the right answer", () => {
    for (const c of cards) {
      expect(c.why.trim().length, cardKey(c)).toBeGreaterThan(3);
      const { options, answer } = shownOptions(c, 5);
      options.forEach((o, i) => {
        if (i === answer) return;
        const no = whyNotOf(c, o);
        if (no) expect(no, cardKey(c)).not.toMatch(/undefined|null|\u2013|\u2014/);
      });
    }
  });

  it("a wrong pick is explained in every game that has something true to say about it", () => {
    const share = (tool: string) => {
      const mine = cards.filter((c) => c.tool === tool);
      let n = 0;
      let said = 0;
      for (const c of mine) {
        const { options, answer } = shownOptions(c, 5);
        options.forEach((o, i) => i !== answer && (n++, whyNotOf(c, o) && said++));
      }
      return said / n;
    };
    for (const tool of ["rx", "sort", "duel", "coach", "mse-trainer", "quick", "say-it", "learn"]) expect(share(tool), tool).toBeGreaterThan(0.9);
  });

  it("asks what tells a patient apart only after the diagnosis", () => {
    expect(cardByKey("duel|du-01:tell")?.after).toBe("du-01");
  });

  it("a second question that only needs matching words is marked, and still opens by its id", () => {
    expect(namesItself("Opioid withdrawal", ["Withdrawal precipitated by buprenorphine", "Lasts a week", "Starts in childhood"])).toBe(true);
    expect(namesItself("Opioid withdrawal", ["Withdrawal after heroin", "Withdrawal after alcohol", "Fear of crowds"])).toBe(false);
    expect(namesItself("Major depressive disorder", ["At least two weeks", "Six months of worry"])).toBe(false);
    const marked = cards.filter((c) => c.givesAway);
    expect(marked.length).toBeGreaterThan(50);
    expect(marked.length).toBeLessThan(200);
    expect(marked.every((c) => c.after && cardByKey(cardKey(c)) && !cardByKey(`duel|${c.after}`)?.givesAway)).toBe(true);
  });
});
