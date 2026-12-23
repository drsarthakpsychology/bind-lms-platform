// How much of our own script each page sends to a phone before anything lazy, without a full build.
// node scripts/page-weight.mjs [--top 12] [--chain text] /dashboard /study/[module]/[section] ...
// It finds the "use client" files a page (with its layouts) reaches, bundles them minified with esbuild and adds up
// what loads at once (zipped). React and Next are left out: they are the same everywhere. An estimate, good for comparing.
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { build } from "esbuild";

const SRC = path.resolve("src");
const args = process.argv.slice(2);
const opt = (n) => { const i = args.indexOf(n); return i < 0 ? null : args.splice(i, 2)[1]; };
const top = Number(opt("--top") ?? 0);
const chainOf = opt("--chain");
const EXT = [".ts", ".tsx", "/index.ts", "/index.tsx", ".json", ""];
const resolve = (from, spec) => {
  const base = spec.startsWith("@/") ? path.join(SRC, spec.slice(2)) : spec.startsWith(".") ? path.resolve(path.dirname(from), spec) : null;
  if (!base) return null;
  for (const e of EXT) if (fs.existsSync(base + e) && fs.statSync(base + e).isFile()) return base + e;
  return null;
};
const cache = new Map();
const info = (f) => {
  if (cache.has(f)) return cache.get(f);
  const t = fs.readFileSync(f, "utf8");
  const head = t.replace(/^(\s|\/\/[^\n]*\n|\/\*[\s\S]*?\*\/)+/, "").slice(0, 40);
  const deps = new Set();
  for (const m of t.matchAll(/^(?:import|export)\s+(type\s+)?([^;'"]*?\s*from\s*)?["']([^"']+)["']/gm)) {
    if (m[1]) continue;
    const names = m[2]?.match(/^\{([\s\S]*)\}\s*from\s*$/)?.[1];
    if (names !== undefined && names.split(",").map((x) => x.trim()).filter(Boolean).every((x) => x.startsWith("type "))) continue;
    const r = resolve(f, m[3]);
    if (r && /\.tsx?$/.test(r)) deps.add(r);
  }
  for (const m of t.matchAll(/\bimport\(\s*["']([^"']+)["']\s*\)/g)) { const r = resolve(f, m[1]); if (r && /\.tsx?$/.test(r)) deps.add(r); }
  const v = { client: /^["']use client["']/.test(head), action: /^["']use server["']/.test(head), deps: [...deps], text: t };
  cache.set(f, v);
  return v;
};
function routeFiles(route) {
  const want = route.split("/").filter(Boolean);
  let found = null;
  (function walk(d, i, layouts) {
    if (found) return;
    const l = path.join(d, "layout.tsx");
    const ls = fs.existsSync(l) ? [...layouts, l] : layouts;
    if (i === want.length && fs.existsSync(path.join(d, "page.tsx"))) { found = [...ls, path.join(d, "page.tsx")]; return; }
    for (const e of fs.readdirSync(d, { withFileTypes: true })) if (e.isDirectory()) {
      if (/^\(/.test(e.name)) walk(path.join(d, e.name), i, ls);
      else if (e.name === want[i]) walk(path.join(d, e.name), i + 1, ls);
    }
  })(path.join(SRC, "app"), 0, []);
  return found;
}
function clientFiles(roots) {
  const seen = new Set(roots), q = [...roots], out = [];
  while (q.length) {
    const f = q.shift(), i = info(f);
    if (i.action) continue;
    if (i.client) { out.push(f); continue; }
    for (const d of i.deps) if (!seen.has(d)) { seen.add(d); q.push(d); }
  }
  return out;
}
const plugin = {
  name: "next-like",
  setup(b) {
    b.onResolve({ filter: /^(react|react-dom|next|scheduler|server-only|client-only)(\/|$)/ }, (a) => ({ path: a.path, external: true }));
    b.onLoad({ filter: /[\\/]src[\\/].*\.tsx?$/ }, (a) => {
      const i = info(a.path);
      if (!i.action) return null;
      const names = [...i.text.matchAll(/^export\s+(?:async\s+function|const)\s+(\w+)/gm)].map((m) => m[1]);
      return { contents: names.map((n) => `export const ${n} = () => {};`).join("\n"), loader: "js" };
    });
  },
};
const kb = (n) => `${(n / 1024).toFixed(0)}`;
for (const route of args) {
  const roots = routeFiles(route);
  if (!roots) { console.log(route, "not found"); continue; }
  const files = clientFiles(roots);
  const r = await build({
    stdin: { contents: files.map((f, i) => `export * as m${i} from ${JSON.stringify(f)};`).join("\n"), resolveDir: process.cwd(), loader: "ts" },
    bundle: true, splitting: true, format: "esm", minify: true, write: false, metafile: true, outdir: "/out", jsx: "automatic", platform: "browser",
    define: { "process.env.NODE_ENV": '"production"' }, plugins: [plugin], logLevel: "error", alias: { "@": SRC }, loader: { ".css": "empty", ".svg": "empty", ".png": "empty", ".woff2": "empty" },
  });
  const outs = r.metafile.outputs;
  const size = new Map(r.outputFiles.map((o) => [path.relative(process.cwd(), o.path), zlib.gzipSync(o.contents).length]));
  const now = new Set(), q = [Object.keys(outs).find((k) => /stdin\.js$/.test(k))];
  while (q.length) { const k = q.pop(); if (now.has(k)) continue; now.add(k); for (const i of outs[k].imports) if (i.kind === "import-statement" && outs[i.path]) q.push(i.path); }
  let gz = 0, raw = 0;
  const by = new Map();
  for (const k of now) {
    gz += size.get(k) ?? 0; raw += outs[k].bytes;
    for (const [f, v] of Object.entries(outs[k].inputs)) { const n = f.replace(/^.*node_modules\/((?:@[^/]+\/)?[^/]+)\/.*$/, "npm:$1"); by.set(n, (by.get(n) ?? 0) + v.bytesInOutput); }
  }
  console.log(`${route}  zipped ${kb(gz)} KB  (${kb(raw)} KB unzipped, ${files.length} client files)`);
  if (top) for (const [f, n] of [...by].sort((a, b) => b[1] - a[1]).slice(0, top)) console.log(`   ${kb(n).padStart(5)}  ${f}`);
  if (chainOf) {
    const inputs = r.metafile.inputs, prev = new Map([["<stdin>", null]]), w = ["<stdin>"];
    while (w.length) { const x = w.shift(); if (x.includes(chainOf)) { const c = []; for (let y = x; y; y = prev.get(y)) c.unshift(y); console.log("   via " + c.join("\n    -> ")); break; } for (const i of inputs[x]?.imports ?? []) if (i.kind !== "dynamic-import" && !prev.has(i.path)) { prev.set(i.path, x); w.push(i.path); } }
  }
}
