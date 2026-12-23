import { describe, expect, it } from "vitest";
import { MEDS } from "@/lib/meds";
import { CLASSES } from "@/lib/meds/classes";
import { RED_FLAGS } from "./observer-seed";
import { VIGNETTES } from "./p3-seed";

/**
 * The same danger sign is routed the same way everywhere a psychologist reads
 * about it: the medicine pages (danger signs), the observer red flags
 * and the observer vignettes.
 */
const EMERGENCY = /emergency|112/i;
const RULES: { sign: string; match: RegExp; route: RegExp }[] = [
  { sign: "a fit", match: /\bfits?\b|seizure/i, route: EMERGENCY },
  { sign: "new confusion", match: /confus/i, route: /emergency|112|medical care now|urgent/i },
  { sign: "chest pain on clozapine", match: /chest pain/i, route: EMERGENCY },
  { sign: "slow breathing", match: /slow (or shallow )?breathing/i, route: EMERGENCY },
  { sign: "rash with blisters", match: /blister/i, route: EMERGENCY },
];

const lines: { where: string; text: string; clozapine: boolean }[] = [
  // "Go to hospital now" is the emergency list; the same-day list must send a worse sign on itself.
  ...[...MEDS.map((m) => ({ id: m.id, ...m.care })), ...CLASSES].flatMap((c) => [...c.now.map((t) => `Emergency: ${t}`), ...c.sameDay].map((text) => ({ where: `medicine page ${c.id}`, text, clozapine: /clozapine/.test(`${c.id} ${text}`) }))),
  ...RED_FLAGS.flatMap((c) => c.flags.map((f) => ({ where: `red flag ${c.class}`, text: `${f.signal}: ${f.guidance}`, clozapine: /clozapine/i.test(f.signal) }))),
  // A vignette is read as a whole: the sign may be in the story and the routing in what to look for.
  ...VIGNETTES.map((v) => ({ where: `vignette ${v.drug_class}`, text: [v.scenario, ...v.expected, v.explanation].join(" "), clozapine: /clozapine/i.test(v.scenario) })),
];

describe("danger signs are routed the same way on every page", () => {
  for (const r of RULES) {
    it(`${r.sign} always goes to ${r.route === EMERGENCY ? "emergency care" : "medical care now"}`, () => {
      const hits = lines.filter((l) => r.match.test(l.text) && (r.sign !== "chest pain on clozapine" || l.clozapine));
      expect(hits.length, r.sign).toBeGreaterThan(0);
      for (const l of hits) expect(l.text, `${l.where}: ${l.text}`).toMatch(r.route);
    });
  }
});
