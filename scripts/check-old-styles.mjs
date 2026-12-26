#!/usr/bin/env node
/**
 * Keeps old habits from coming back during the redesign (docs/VIBHA_BRIEF.md).
 * Each count below may go down, never up. When it goes down, run
 *   node scripts/check-old-styles.mjs --save
 * and commit the smaller numbers. Runs without any package installed.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const RULES = {
  "Plain browser menu (<select>): use our own picker": { in: ["src"], find: /<select[\s>]/g },
  "Plain browser date or time box: use our own calendar": { in: ["src"], find: /type="(?:date|time|datetime-local|month)"/g },
  "Browser pop-up (confirm, alert, prompt): use our own panel": { in: ["src"], find: /window\.(?:confirm|alert|prompt)\(/g },
  "Phone pop-up (Alert.alert): use our own panel": { in: ["apps/mobile/src", "apps/mobile/app"], find: /Alert\.alert\(/g },
  "Jyo, the old character": { in: ["src", "apps/mobile/src", "apps/mobile/app"], find: /\bJyo\b/g },
};
const LIMITS = "scripts/old-styles-limits.json";

const files = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules") return [];
    if (statSync(path).isDirectory()) return files(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });

const now = {};
const places = {};
for (const [rule, { in: dirs, find }] of Object.entries(RULES)) {
  now[rule] = 0;
  places[rule] = [];
  for (const path of dirs.flatMap(files)) {
    const n = (readFileSync(path, "utf8").match(find) ?? []).length;
    if (n) (now[rule] += n), places[rule].push(`${path} (${n})`);
  }
}

if (process.argv.includes("--save")) {
  writeFileSync(LIMITS, JSON.stringify(now, null, 2) + "\n");
  console.log("Saved", now);
  process.exit(0);
}

const limit = JSON.parse(readFileSync(LIMITS, "utf8"));
let bad = false;
for (const [rule, n] of Object.entries(now)) {
  const max = limit[rule] ?? 0;
  if (n > max) {
    bad = true;
    console.error(`NOT ALLOWED  ${rule}\n  was ${max}, now ${n}. Found in:\n  ${places[rule].join("\n  ")}`);
  } else console.log(`ok  ${rule}: ${n}${n < max ? ` (was ${max}, run with --save)` : ""}`);
}
process.exit(bad ? 1 : 0);
