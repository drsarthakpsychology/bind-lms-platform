// Finds browser code ("use client") that pulls in server-only code, which type checks and tests do not catch but a real build refuses.
// Also finds website files that import from apps/ (the website build does not have that folder; name such a test *.app.test.ts).
// node scripts/client-server-check.mjs   (exit 1 and the chain when it finds one)
import fs from "node:fs";
import path from "node:path";
const SRC = path.resolve("src");
const files = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && !/\.(test|spec)\.|\.d\.ts$/.test(e.name)) files.push(p); } })(SRC);
const known = new Set(files);
const resolve = (from, spec) => {
  const base = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  for (const c of [base, base + ".ts", base + ".tsx", path.join(base, "index.ts"), path.join(base, "index.tsx")]) if (known.has(c)) return c;
  return null;
};
const info = new Map();
for (const f of files) {
  const t = fs.readFileSync(f, "utf8");
  const head = t.replace(/^(\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)+/, "").slice(0, 40);
  const deps = [];
  let serverOnly = false;
  for (const m of t.matchAll(/^(?:import|export)\s+(type\s+)?([^;'"]*?\s*from\s*)?["']([^"']+)["']/gm)) {
    if (m[1]) continue;
    const names = m[2]?.match(/^\{([\s\S]*)\}\s*from\s*$/)?.[1];
    if (names !== undefined && names.split(",").map((x) => x.trim()).filter(Boolean).every((x) => x.startsWith("type "))) continue;
    if (["server-only", "next/headers"].includes(m[3])) serverOnly = true;
    const r = resolve(f, m[3]);
    if (r) deps.push(r);
  }
  info.set(f, { client: /^["']use client["']/.test(head), server: /^["']use server["']/.test(head), serverOnly, deps });
}
const bad = [];
for (const [f, i] of info) {
  if (!i.client) continue;
  const seen = new Map([[f, null]]);
  const q = [f];
  while (q.length) {
    const x = q.shift();
    const n = info.get(x);
    if (n.serverOnly && x !== f) { const chain = []; for (let y = x; y; y = seen.get(y)) chain.unshift(path.relative(SRC, y)); bad.push(chain.join("  ->  ")); break; }
    for (const d of n.deps) if (!seen.has(d) && !info.get(d).server) { seen.set(d, x); q.push(d); }
  }
}
const apps = [];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(ts|tsx)$/.test(e.name) && !/\.app\.test\.ts$/.test(e.name) && /(?:from\s*|import\(\s*|import\s+)["'](?:\.\.\/)+(?:apps|packages)\//.test(fs.readFileSync(p, "utf8"))) apps.push(path.relative(SRC, p)); } })(SRC);
for (const a of apps) bad.push(`${a}  ->  apps/ (not in the website build)`);
for (const b of bad) console.log(b);
console.log(bad.length ? `${bad.length} faults: browser code with server-only code, or website code with app code.` : `No browser file pulls in server-only code (${files.length} files).`);
process.exit(bad.length ? 1 : 0);
