/**
 * For writers: study questions whose right option gives itself away by being
 * clearly the longest (over 1.4 times the average length of the others).
 * Lengthen the wrong options, or trim the right one. Changes nothing.
 *
 *   node scripts/option-length-check.mjs               every topic: how many
 *   node scripts/option-length-check.mjs depression    one topic: each question
 *   node scripts/option-length-check.mjs --all         every topic, each question
 */
import { readdirSync, readFileSync } from "node:fs";

const LIMIT = 1.4;
const DIR = "src/content/study";
const arg = process.argv[2];
const topicOf = (f) => f.replace(/(-\d+|-qa(-\d+)?)?\.ts$/, "");
const plain = (s) => s.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`\\]/g, "").trim();

/** The questions in one file: { q, right, wrong[], line }. */
function questions(src) {
  const out = [];
  let on = false, q = null;
  const end = () => { if (q?.right && q.wrong.length) out.push(q); q = null; };
  src.replace(/\r/g, "").split("\n").forEach((raw, i) => {
    const l = raw.trim();
    if (/^:::/.test(l)) { end(); on = /^:::mcq\b/.test(l); return; }
    if (!on || !l) return;
    if (/^Q:/i.test(l)) { end(); q = { q: plain(l.replace(/^Q:\s*/i, "")), right: "", wrong: [], line: i + 1 }; return; }
    const o = /^[-*]\s+(.*)$/.exec(l);
    if (!q || !o) return;
    // A star straight before the words marks the right option; two stars are bold.
    if (/^\*(?!\*)/.test(o[1])) q.right = plain(o[1]);
    else q.wrong.push(plain(o[1]));
  });
  end();
  return out;
}

const topics = new Map();
for (const f of readdirSync(DIR).filter((x) => x.endsWith(".ts") && !x.endsWith(".test.ts")).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))) {
  const list = questions(readFileSync(`${DIR}/${f}`, "utf8"));
  if (!list.length) continue;
  const t = topics.get(topicOf(f)) ?? { total: 0, long: [] };
  t.total += list.length;
  for (const x of list) {
    const avg = x.wrong.reduce((n, w) => n + w.length, 0) / x.wrong.length;
    if (x.right.length > LIMIT * avg && x.right.length > Math.max(...x.wrong.map((w) => w.length))) t.long.push({ ...x, file: f, times: x.right.length / avg });
  }
  topics.set(topicOf(f), t);
}

const one = arg && arg !== "--all" ? arg : null;
if (one && !topics.has(one)) {
  console.error(`No questions found for "${one}". Topics: ${[...topics.keys()].join(", ")}`);
  process.exit(2);
}
let total = 0, long = 0;
for (const [name, t] of [...topics].filter(([n]) => !one || n === one).sort((a, b) => b[1].long.length - a[1].long.length)) {
  total += t.total;
  long += t.long.length;
  console.log(`${name}: ${t.long.length} of ${t.total}`);
  if (arg) for (const x of t.long.sort((a, b) => b.times - a.times)) console.log(`  ${x.file}:${x.line}  ${x.times.toFixed(1)}x  ${x.q}\n      right: ${x.right}`);
}
console.log(`\n${long} of ${total} questions have a right option that is clearly the longest.`);
