#!/usr/bin/env node
/**
 * Motion budget: measures how steady and how quick a list of pages feels.
 *
 * For each page it records, on a phone-sized screen with a slowed processor
 * and network:
 *   load shift   layout shift from the first paint until the page settles
 *                (the skeleton to page hand-over). Budget 0.02.
 *   visit shift  layout shift for the whole visit, taps included. Budget 0.05.
 *   tap p75      tap to next paint, 75th centile over the taps. Budget 200 ms.
 *   tap max      the slowest single tap. Budget 500 ms.
 *   animations   running animations that move a property outside the allowed
 *                list (anything that is not opacity, transform, colour, ...).
 *                Budget 0.
 * It prints one table row per page and exits 1 when any page is over budget.
 *
 *   node e2e/motion-budget.mjs --base http://localhost:3000 --routes /,/learn
 *   node e2e/motion-budget.mjs --base http://localhost:3000 --routes e2e/motion-budget.routes.json --state auth.json
 *   node e2e/motion-budget.mjs --serve e2e/fixtures/motion-budget --routes /steady.html,/shifty.html
 *
 * Where the pages come from (first one that is set wins):
 *   --base <url>        or env MOTION_BUDGET_BASE
 *   --serve <folder>    serve a static folder on a free local port (a harness)
 * What to open:
 *   --routes <list>     comma list of paths, or a .json file: an array of "/path"
 *                       or { "path": "/x", "tap": "button.save", "name": "Save" }
 *                       or env MOTION_BUDGET_ROUTES
 * Signed in (optional):
 *   --state <file>      a Playwright storage state file (cookies and local
 *                       storage of a signed-in browser), or env MOTION_BUDGET_STATE.
 *                       The script only hands the path to Playwright. Nothing is
 *                       read, printed or stored by this script.
 * Options:
 *   --width 360 --height 800   --cpu 4 (slowdown, 1 = none)   --network fast3g|none
 *   --taps 3                   taps per page, on the first control (or the "tap" selector)
 *   --dev                      tap speed is reported but never fails (a dev server is slow)
 *   --load-cls 0.02 --visit-cls 0.05 --tap-p75 200 --tap-max 500
 *   --allow "margin-top,max-height"   extra properties that may animate
 *   --json <file>              also write the numbers as JSON
 *   --chrome <path>            Chromium binary (defaults to the local Playwright one)
 * Exit codes: 0 within budget, 1 over budget, 2 could not measure (bad input,
 * page did not load, or a signed-in page sent us to the sign-in page).
 */
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export const DEFAULT_BUDGET = { loadCls: 0.02, visitCls: 0.05, tapP75: 200, tapMax: 500, animations: 0 };

/** Properties that may animate (they do not move other things around). */
export const ALLOWED_PROPS = [
  "opacity", "transform", "translate", "scale", "rotate", "filter", "backdrop-filter", "clip-path",
  "color", "background-color", "border-color", "outline-color", "text-decoration-color", "box-shadow",
  "fill", "stroke", "stroke-dashoffset", "stroke-dasharray", "visibility", "offset-distance",
];

export function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith("--")) {
      out[a.slice(2)] = next;
      i++;
    } else out[a.slice(2)] = "1";
  }
  return out;
}

/** "/a,/b" or a parsed JSON array into [{ path, tap?, name }]. */
export function normalizeRoutes(input) {
  const list = Array.isArray(input) ? input : String(input ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  return list.map((r) => {
    const o = typeof r === "string" ? { path: r } : { ...r };
    if (!o.path || typeof o.path !== "string") throw new Error(`A route needs a path: ${JSON.stringify(r)}`);
    if (!o.path.startsWith("/")) o.path = `/${o.path}`;
    return { path: o.path, tap: o.tap ?? null, name: o.name ?? o.path };
  });
}

export function percentile(values, p) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const rank = Math.ceil((p / 100) * s.length);
  return s[Math.min(s.length, Math.max(1, rank)) - 1];
}

/** Turns raw measurements into numbers, then checks them against the budget. */
export function judge(raw, budget, opts = {}) {
  const loadCls = round(raw.shifts.filter((s) => s.phase === "load").reduce((a, s) => a + s.value, 0), 4);
  const visitCls = round(raw.shifts.reduce((a, s) => a + s.value, 0), 4);
  const tapP75 = percentile(raw.taps, 75);
  const tapMax = raw.taps.length ? Math.max(...raw.taps) : null;
  const bad = [...new Set(raw.badAnimations)];
  const fails = [];
  if (loadCls > budget.loadCls) fails.push(`load shift ${loadCls} > ${budget.loadCls}`);
  if (visitCls > budget.visitCls) fails.push(`visit shift ${visitCls} > ${budget.visitCls}`);
  if (bad.length > budget.animations) fails.push(`animates ${bad.join(", ")}`);
  const tapNotes = [];
  if (tapP75 !== null && tapP75 > budget.tapP75) tapNotes.push(`tap p75 ${tapP75}ms > ${budget.tapP75}ms`);
  if (tapMax !== null && tapMax > budget.tapMax) tapNotes.push(`slowest tap ${tapMax}ms > ${budget.tapMax}ms`);
  const tapFails = opts.dev ? [] : tapNotes;
  const all = [...fails, ...tapFails];
  return { loadCls, visitCls, tapP75, tapMax, tapCount: raw.taps.length, badAnimations: bad, fails: all, notes: opts.dev ? tapNotes : [], ok: all.length === 0 };
}

const round = (n, d) => Math.round(n * 10 ** d) / 10 ** d;

export function formatTable(rows) {
  const head = ["page", "load shift", "visit shift", "tap p75", "tap max", "bad animations", "result"];
  const body = rows.map((r) => [
    r.name,
    String(r.loadCls ?? "-"),
    String(r.visitCls ?? "-"),
    r.tapP75 === null || r.tapP75 === undefined ? "no tap" : `${r.tapP75} ms`,
    r.tapMax === null || r.tapMax === undefined ? "-" : `${r.tapMax} ms`,
    r.badAnimations?.length ? r.badAnimations.join(" ") : "none",
    r.error ? `ERROR ${r.error}` : r.ok ? (r.notes?.length ? "ok (tap slow, dev)" : "ok") : `OVER: ${r.fails.join("; ")}`,
  ]);
  const widths = head.map((h, i) => Math.max(h.length, ...body.map((b) => b[i].length)));
  const line = (cells) => cells.map((c, i) => (i === cells.length - 1 ? c : c.padEnd(widths[i]))).join("  ");
  return [line(head), line(widths.map((w, i) => (i === widths.length - 1 ? "------" : "-".repeat(w)))), ...body.map(line)].join("\n");
}

/** Runs in the page before anything else: collects shifts, tap timings and animations. */
function collector(allowed) {
  const mb = (window.__mb = { phase: "load", shifts: [], events: [], bad: [] });
  const allow = new Set(allowed);
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) mb.shifts.push({ value: e.value, phase: mb.phase });
    }).observe({ type: "layout-shift", buffered: true });
  } catch { /* not supported */ }
  try {
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (e.interactionId) mb.events.push({ id: e.interactionId, duration: e.duration, name: e.name });
    }).observe({ type: "event", durationThreshold: 16, buffered: true });
  } catch { /* not supported */ }
  const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);
  const sample = () => {
    if (!document.getAnimations) return;
    for (const a of document.getAnimations()) {
      if (a.playState !== "running") continue;
      let props = [];
      if (a.transitionProperty) props = [a.transitionProperty];
      else if (a.effect && a.effect.getKeyframes) {
        const set = new Set();
        for (const k of a.effect.getKeyframes()) for (const key of Object.keys(k)) if (!["offset", "easing", "composite", "computedOffset"].includes(key)) set.add(kebab(key === "cssFloat" ? "float" : key));
        props = [...set];
      }
      for (const p of props) if (p !== "all" && !allow.has(p)) mb.bad.push(p);
    }
  };
  setInterval(sample, 80);
}

function findChrome(explicit) {
  if (explicit) return explicit;
  for (const p of ["/opt/pw-browsers/chromium-1243/chrome-linux64/chrome"]) if (fs.existsSync(p)) return p;
  return undefined;
}

function serveFolder(dir) {
  const root = path.resolve(dir);
  const types = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml" };
  const server = http.createServer((req, res) => {
    const url = new URL(req.url ?? "/", "http://x");
    let file = path.join(root, decodeURIComponent(url.pathname));
    if (!file.startsWith(root)) return void res.writeHead(403).end();
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) return void res.writeHead(404).end("not found");
    res.writeHead(200, { "content-type": types[path.extname(file)] ?? "application/octet-stream" });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, "127.0.0.1", () => resolve({ server, base: `http://127.0.0.1:${server.address().port}` })));
}

async function measure(browser, base, route, o) {
  const ctx = await browser.newContext({
    viewport: { width: o.width, height: o.height },
    hasTouch: true,
    isMobile: true,
    deviceScaleFactor: 2,
    ...(o.state ? { storageState: o.state } : {}),
  });
  const page = await ctx.newPage();
  try {
    await page.addInitScript(collector, ALLOWED_PROPS.concat(o.allow));
    const cdp = await ctx.newCDPSession(page);
    if (o.cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: o.cpu });
    if (o.network === "fast3g") {
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
    }
    const resp = await page.goto(new URL(route.path, base).href, { waitUntil: "load", timeout: 60000 });
    if (!resp || resp.status() >= 400) throw new Error(`page answered ${resp ? resp.status() : "nothing"}`);
    const final = new URL(page.url());
    if (/^\/(login|sign-?in)\b/.test(final.pathname) && !/^\/(login|sign-?in)\b/.test(route.path)) throw new Error("sent to the sign-in page: pass a signed-in --state file");
    await page.waitForLoadState("networkidle", { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1000);
    await page.evaluate(() => { window.__mb.phase = "visit"; });

    const target = route.tap ? page.locator(route.tap).first() : page.locator('button:not([disabled]), [role="button"]:not([aria-disabled="true"])').first();
    if ((await target.count()) > 0) {
      const box = await target.boundingBox();
      if (box) {
        for (let i = 0; i < o.taps; i++) {
          const startUrl = page.url();
          await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2);
          await page.waitForTimeout(500);
          if (page.url() !== startUrl) break; // the tap opened another page
        }
      }
    }
    await page.waitForTimeout(500);
    const raw = await page.evaluate(() => window.__mb);
    // One interaction (down, up, click) shares an id: its time is the longest piece.
    const byId = new Map();
    for (const e of raw.events) byId.set(e.id, Math.max(byId.get(e.id) ?? 0, e.duration));
    return { shifts: raw.shifts, taps: [...byId.values()].map((d) => Math.round(d)), badAnimations: raw.bad };
  } finally {
    await ctx.close();
  }
}

export async function main(argv) {
  const a = parseArgs(argv);
  const env = process.env;
  const num = (k, d) => (a[k] !== undefined ? Number(a[k]) : d);
  const budget = { loadCls: num("load-cls", DEFAULT_BUDGET.loadCls), visitCls: num("visit-cls", DEFAULT_BUDGET.visitCls), tapP75: num("tap-p75", DEFAULT_BUDGET.tapP75), tapMax: num("tap-max", DEFAULT_BUDGET.tapMax), animations: DEFAULT_BUDGET.animations };
  const routesArg = a.routes ?? env.MOTION_BUDGET_ROUTES;
  let routes;
  try {
    const raw = routesArg && routesArg.endsWith(".json") ? JSON.parse(fs.readFileSync(routesArg, "utf8")) : routesArg;
    routes = normalizeRoutes(raw);
    if (!routes.length) throw new Error("no routes. Pass --routes /a,/b or a .json file.");
  } catch (e) {
    console.error(`motion-budget: ${e.message}`);
    return 2;
  }
  const state = a.state ?? env.MOTION_BUDGET_STATE;
  if (state && !fs.existsSync(state)) {
    console.error(`motion-budget: the signed-in state file was not found: ${state}`);
    return 2;
  }
  let served = null;
  let base = a.base ?? env.MOTION_BUDGET_BASE;
  if (!base && a.serve) {
    served = await serveFolder(a.serve);
    base = served.base;
  }
  if (!base) {
    console.error("motion-budget: say where the pages are: --base http://localhost:3000 (or env MOTION_BUDGET_BASE), or --serve <folder>");
    return 2;
  }
  const opts = {
    width: num("width", 360), height: num("height", 800), cpu: num("cpu", 4), network: a.network ?? "fast3g",
    taps: num("taps", 3), state, allow: (a.allow ?? "").split(",").map((s) => s.trim()).filter(Boolean),
  };
  const require = createRequire(import.meta.url);
  const { chromium } = require("playwright");
  const chrome = findChrome(a.chrome);
  const browser = await chromium.launch(chrome ? { executablePath: chrome } : {});
  const rows = [];
  try {
    for (const route of routes) {
      try {
        const raw = await measure(browser, base, route, opts);
        rows.push({ name: route.name, path: route.path, ...judge(raw, budget, { dev: Boolean(a.dev) }) });
      } catch (e) {
        rows.push({ name: route.name, path: route.path, ok: false, fails: [], error: String(e.message ?? e).split("\n")[0] });
      }
    }
  } finally {
    await browser.close();
    served?.server.close();
  }
  console.log(`\nMotion budget at ${opts.width}x${opts.height}, processor ${opts.cpu}x slower, network ${opts.network}${a.dev ? ", tap speed reported only (--dev)" : ""}`);
  console.log(`Budget: load shift ${budget.loadCls}, visit shift ${budget.visitCls}, tap p75 ${budget.tapP75} ms, slowest tap ${budget.tapMax} ms, bad animations ${budget.animations}\n`);
  console.log(formatTable(rows));
  if (a.json) fs.writeFileSync(a.json, JSON.stringify({ base: served ? "(local harness)" : base, budget, rows }, null, 2));
  if (rows.some((r) => r.error)) {
    console.log("\nSome pages could not be measured.");
    return 2;
  }
  const over = rows.filter((r) => !r.ok).length;
  console.log(over ? `\n${over} of ${rows.length} pages over budget.` : `\nAll ${rows.length} pages within budget.`);
  return over ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).then((code) => process.exit(code), (e) => { console.error(e); process.exit(2); });
}
