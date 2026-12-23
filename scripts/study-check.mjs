/**
 * For writers rebuilding a study topic: what changed that must not change.
 *
 *   node scripts/study-check.mjs depression            compares with agent/vibha-next
 *   node scripts/study-check.mjs depression main       compares with another branch
 *
 * Reads src/content/study/<topic>.ts and its parts (<topic>-1.ts, <topic>-qa.ts).
 * Rules and reasons: docs/STUDY_WRITING.md.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";

const [topic, base = "agent/vibha-next"] = process.argv.slice(2);
const DIR = "src/content/study";
if (!topic || !existsSync(`${DIR}/${topic}.ts`)) {
  console.error("usage: node scripts/study-check.mjs <topic file name, such as depression> [branch]");
  process.exit(2);
}
const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28 });
const mine = (f) => new RegExp(`^${topic}(-\\d+|-qa(-\\d+)?)?\\.ts$`).test(f);
const order = (a, b) => a.localeCompare(b, "en", { numeric: true });
const now = readdirSync(DIR).filter(mine).sort(order).map((f) => readFileSync(`${DIR}/${f}`, "utf8")).join("\n");
const was = git("ls-tree", "--name-only", `${base}:${DIR}`).split("\n").filter(mine).sort(order).map((f) => git("show", `${base}:${DIR}/${f}`)).join("\n");

/** Section numbers, checkpoint groups and questions of a topic's text. */
function read(src) {
  const sections = [], groups = [], mcq = new Map(), cards = new Set(), left = [];
  let part = "", group = null, box = "", q = null;
  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const l = raw.trim();
    if (/^# /.test(raw)) { part = l; group = null; continue; }
    const h = /^## (\S+)\s+(.*)$/.exec(raw);
    if (h) {
      sections.push(h[1]);
      // The same grouping as src/lib/study/checkpoints.ts: threes inside one Part, none in the exam zone.
      if (!/exam zone/i.test(part) && !/^module test\b/i.test(h[2])) {
        if (!group || group.length === 3) groups.push((group = []));
        group.push(h[1]);
      }
      continue;
    }
    const open = /^:::(\w+)/.exec(l);
    if (open) { if (["mcq", "recall", "viva"].includes(open[1])) box = open[1]; if (/^(clinician|student)$/.test(open[1])) left.push(open[1]); q = null; continue; }
    if (l === ":::") { box = ""; q = null; continue; }
    if (!box || !l) continue;
    if (box !== "mcq") { cards.add(l.replace(/^(?:\d+[.)]|[-*])\s+/, "").split(box === "recall" ? "||" : "::")[0].trim()); continue; }
    if (/^Q:/i.test(l)) mcq.set((q = l.replace(/^Q:\s*/i, "")), "");
    else if (q && /^[-*]\s+\*(?!\*)/.test(l)) mcq.set(q, l.replace(/^[-*]\s+\*/, "").trim());
  }
  return { sections, groups: groups.map((g) => g.join(" ")), mcq, cards, left };
}

const a = read(was), b = read(now);
let bad = 0;
const say = (title, list) => {
  if (!list.length) return;
  bad++;
  console.log(`\n${title}`);
  for (const x of list) console.log(`  - ${x}`);
};
say("Section numbers that are gone (progress, bookmarks and notes are saved under them):", a.sections.filter((n) => !b.sections.includes(n)));
say("Checkpoints that now hold other sections (results are saved by checkpoint number):", a.groups.flatMap((g, i) => (b.groups[i] === g ? [] : [`checkpoint ${i + 1}: was ${g}, now ${b.groups[i] ?? "gone"}`])));
say("Questions that are gone or reworded (answers are saved under the exact words):", [...a.mcq.keys()].filter((q) => !b.mcq.has(q)));
say("Same question, different right answer (fine only if the old one was wrong):", [...a.mcq].filter(([q, r]) => b.mcq.has(q) && b.mcq.get(q) !== r).map(([q, r]) => `${q}\n      was: ${r}\n      now: ${b.mcq.get(q)}`));
say("Recall and viva questions that are gone or reworded:", [...a.cards].filter((q) => !b.cards.has(q)));
say("Dashes (use a comma, a full stop or \"to\"):", now.split("\n").filter((l) => /[\u2013\u2014]/.test(l)).map((l) => l.trim().slice(0, 120)));
if (b.left.length) say("Old view blocks still to sort:", [`${b.left.filter((x) => x === "clinician").length} :::clinician, ${b.left.filter((x) => x === "student").length} :::student`]);
console.log(bad ? "\nLook at each line above before you commit." : "Nothing that must stay has changed.");
process.exit(bad ? 1 : 0);
