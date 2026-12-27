import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ASK_INSTEAD, CASE_STEPS, MODULE_MORE, TRY } from "./learn-words";

/** The content the lines must come from: never the homepage itself. */
const FROM = ["src/components/home", "src/lib/learn", "src/lib/decode", "src/lib/games-sims"];
const files = (dir: string): string[] => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? files(join(dir, e.name)) : e.name.endsWith(".ts") && !e.name.endsWith(".test.ts") ? [join(dir, e.name)] : []));
const flat = (s: string) => ` ${s.toLowerCase().replace(/\\u00a0/g, " ").replace(/[^a-z0-9]+/g, " ").trim()} `;

/** The page's own words around a line: no clinical claim. */
const OURS = [
  /^What (do you (do|ask|tell him|suggest)|comes first|goes in)\?$/, /^Which defence is it\?$/, /^That is displacement\.$/,
  /^(A boy of 9|A man of 75|A young woman with fear of dogs)\.$/, /^For your supervisor$/,
];
/** Joined from two lines of the content, or said as a question: here the lines themselves. */
const JOINED: Record<string, string[]> = {
  "Low mood and panic attacks.": ["low mood and panic attacks"],
  "First, she finds her own reason to get better.": ["she finds her own reason to get better"],
  "Then small daily plans to restart her routine.": ["small daily plans to restart her routine"],
  "Tell me what has brought you here today.": ["tell me what has brought you here today"],
  "What is fitness to stand trial mainly about?": ["fitness to stand trial is mainly about"],
  "Small daily plans first, then CBT for negative thinking.": ["small daily plans", "behavioural activation first then cbt for negative thinking"],
  "Thyroid problems can look like depression": ["thyroid problems and other illnesses can look like depression"],
  "ask for a medical check.": ["ask for a medical check"],
};

describe("the clinical lines of the homepage", () => {
  it("stand word for word in the content of the repository", () => {
    const all = FROM.flatMap(files).map((f) => flat(readFileSync(f, "utf8"))).join(" ");
    const said = [...MODULE_MORE.flatMap((m) => [m.example, m.ask, m.answer]), ...Object.values(ASK_INSTEAD), ...CASE_STEPS.flatMap((c) => ["text" in c ? c.text : "", ...("talk" in c ? c.talk.map(([, t]) => t) : [])]), TRY.who, TRY.says, TRY.ask, ...TRY.answers.flatMap((a) => [a.text, a.then])];
    const lines = said.flatMap((s) => s.split(/(?<=[.?!][\u201d]?)\s+|:\s+/)).filter(Boolean);
    expect(lines.length).toBeGreaterThan(90);
    const missing = lines.filter((l) => !OURS.some((r) => r.test(l)) && !(JOINED[l] ?? [l]).every((x) => all.includes(flat(x))));
    expect(missing).toEqual([]);
  });
});
