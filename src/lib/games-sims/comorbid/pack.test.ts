import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { CLEAR, DIAGNOSES, RULEOUTS, SYMPTOMS } from "./cards";
import { newGame, pool, runBots, type Setup } from "./game";

const setup = (seed: string, pack?: 2): Setup => ({ seed, mode: "bot", level: 3, names: ["You", "Bot"], ...(pack ? { pack } : {}) });
const ids = (g: ReturnType<typeof newGame>) => [...g.deck, ...g.seats[0].hand, ...g.seats[1].hand].map((c) => `${c.kind}:${c.id}`);

describe("Comorbid later cards (pack 2)", () => {
  it("an older client, which sends no pack, is never dealt a later card", () => {
    const later = new Set([...SYMPTOMS, ...RULEOUTS].filter((x) => x.pack).map((x) => x.id));
    const laterDx = new Set(DIAGNOSES.filter((d) => d.pack).map((d) => d.id));
    expect(later.size).toBeGreaterThan(10);
    for (let i = 0; i < 300; i++) {
      const g = newGame(setup(`old${i}`));
      expect(g.seats.some((s) => laterDx.has(s.dx))).toBe(false);
      expect(ids(g).some((x) => later.has(x.split(":")[1]))).toBe(false);
    }
    expect(pool().diagnoses.length).toBe(14);
  });
  it("pack 2 deals the later diagnoses, and they can be won", () => {
    const seen = new Set<string>();
    let won = 0;
    for (let i = 0; i < 400; i++) {
      const g = runBots(newGame({ ...setup(`new${i}`, 2), mode: "pass" }));
      for (const s of g.seats) seen.add(s.dx);
      if (g.seats.some((s) => DIAGNOSES.find((d) => d.id === s.dx)?.pack)) won += 1;
    }
    for (const d of DIAGNOSES.filter((x) => x.pack)) expect(seen.has(d.id), d.id).toBe(true);
    expect(won).toBeGreaterThan(50);
  });
  it("the app's copy of the card words matches the cards", () => {
    const data = JSON.parse(readFileSync(join(__dirname, "../../../../apps/mobile/src/practise/data/app-data.json"), "utf8"));
    expect(data.COMORBID.SYMPTOMS.map((x: { id: string }) => x.id)).toEqual(SYMPTOMS.map((x) => x.id));
    expect(data.COMORBID.RULEOUTS.map((x: { id: string }) => x.id)).toEqual(RULEOUTS.map((x) => x.id));
    expect(data.COMORBID.DIAGNOSES.map((x: { id: string }) => x.id)).toEqual(DIAGNOSES.map((x) => x.id));
    expect(data.COMORBID.CLEAR.id).toBe(CLEAR.id);
  });
});
